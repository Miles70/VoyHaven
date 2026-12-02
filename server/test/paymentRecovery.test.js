import { TravelBooking } from '../src/models/TravelBooking.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { adminBooking, bookingFilters } from '../src/routes/admin.js';
import { claimCardCheckout } from '../src/services/cardCheckout.js';
import { recoverCardBooking } from '../src/services/finalizeBooking.js';
import { classifyCardIntent, observeCardPayment } from '../src/services/cardPaymentStatus.js';

const now = new Date('2026-12-02T15:00:00Z');
const booking = {
  _id: 'fixture', kind: 'hotel', clientReference: 'T-FIXTURE', status: 'processing',
  prebookId: 'prebook', bookingAttemptAt: new Date(Number(now) - 200000),
  payment: { method: 'card', transactionId: 'pi_fixture' }, total: 120, currency: 'EUR',
};
const authorized = async () => ({ status: 'verified', funds: 'authorized' });
const bookings = { async findOneAndUpdate(_filter, update) { return update.$set; } };

test('restart can send an explicitly undispatched hotel booking, then only looks up an ambiguous one', async () => {
  const prepared = { ...booking, bookingDispatchAt: null };
  let dispatches = 0;
  const dispatch = async () => { dispatches++; return { status: 'processing' }; };
  const refresh = async b => b;
  await recoverCardBooking(prepared, { observe: authorized, dispatch, refresh, bookings, now });
  assert.equal(dispatches, 1);
  for (const state of [{ ...booking, bookingDispatchAt: booking.bookingAttemptAt }, booking]) {
    const result = await recoverCardBooking(state, { observe: authorized, dispatch, refresh, bookings, now });
    assert.equal(result.paymentReview.reason, 'booking_unresolved');
    assert.equal(result.paymentReview.funds, 'authorized');
  }
  assert.equal(dispatches, 1);
});

test('ambiguous flight attempt uses read-before-bounded-replay, with the same documented prebook', async () => {
  const flight = { ...booking, kind: 'flight', bookingDispatchAt: booking.bookingAttemptAt };
  const prebook = { prebookId: flight.prebookId, transactionId: flight.payment.transactionId, price: flight.total, currency: flight.currency };
  const refresh = async b => b;
  let calls = 0;
  const dispatch = async (record, options) => {
    assert.equal(record.prebookId, flight.prebookId);
    assert.equal(options.replay, true);
    assert.equal(options.observation.funds, 'authorized');
    assert.equal(options.observation.checkedAt, now);
    calls++;
  };
  const probe = async (record, data) => recoverCardBooking(record, {
    observe: authorized, refresh, dispatch, bookings, now,
    getFlightPrebook: async () => ({ data: [data] }),
  });
  const found = await probe(flight, { ...prebook, booking: { bookingId: 'provider' } });
  assert.equal(found['flight.providerBookingId'], 'provider');
  await probe(flight, { ...prebook, transactionId: 'pi_other' });
  await probe({ ...flight, bookingReplayCount: 2 }, prebook);
  assert.equal(calls, 0);
  await probe(flight, prebook);
  assert.equal(calls, 1);
});

test('failed booking exposes authorization, capture, cancellation, and independently confirmed refund', async () => {
  const failed = { ...booking, status: 'failed', paymentStatus: 'pending' };
  for (const [funds, refund, expected] of [
    ['authorized', 'unknown', undefined], ['captured', 'unknown', 'paid'],
    ['captured', 'pending', 'paid'], ['captured', 'refunded', 'failed'],
    ['canceled', 'unknown', 'failed'],
  ]) {
    const update = await recoverCardBooking(failed, { observe: async () => ({ funds, refund }), bookings, now });
    assert.equal(update.paymentStatus, expected);
    const row = adminBooking({ ...failed, ...update, cardCredentials: 'private-fixture' });
    assert.equal(row.paymentReview.reason, 'booking_failed');
    assert.equal(row.paymentReview.funds, funds);
    assert.equal(row.paymentReview.refund, refund);
    assert.equal(JSON.stringify(row).includes('private-fixture'), false);
  }
  assert.deepEqual(bookingFilters({ review: 'true' })['paymentReview.reason'], { $exists: true });
});

test('legacy checkout without a retry key is accepted once and an existing legacy payment is never replaced', async () => {
  const original = process.env.NUITEE_API_KEY;
  process.env.NUITEE_API_KEY = 'sand_fixture';
  const records = new Map();
  const claims = {
    async create(row) {
      if (records.has(row._id)) throw Object.assign(new Error('duplicate'), { code: 11000 });
      records.set(row._id, row);
    },
    async findById(key) { return records.get(key); },
    async deleteOne({ _id }) { records.delete(_id); },
  };
  try {
    await assert.rejects(claimCardCheckout(undefined, ['hotel', 1], {
      claims, bookings: { findOne: async () => booking }, legacyFilter: { offerId: 'old-offer' },
    }), { statusCode: 409 });
    assert.equal(records.size, 0);
    const options = { claims, bookings: { findOne: async () => null } };
    const created = await claimCardCheckout(undefined, ['hotel', 1], options);
    assert.equal(created.access.token.length, 64);
    await assert.rejects(claimCardCheckout(undefined, ['hotel', 1], options), { statusCode: 409 });
  } finally {
    if (original === undefined) delete process.env.NUITEE_API_KEY; else process.env.NUITEE_API_KEY = original;
  }
});

test('verified Stripe settlement only confirms a refund from a matching refund list', async () => {
  const oldKey = process.env.NUITEE_API_KEY;
  const oldRead = process.env.NUITEE_STRIPE_READ_KEY;
  process.env.NUITEE_API_KEY = 'sand_fixture';
  process.env.NUITEE_STRIPE_READ_KEY = 'rk_test_fixture';
  const intent = { id: 'pi_fixture', object: 'payment_intent', amount: 12000, amount_received: 12000, currency: 'eur', status: 'succeeded' };
  assert.equal(classifyCardIntent(intent, booking, 'sandbox'), 'verified');
  try {
    for (const [paymentIntent, expected] of [['pi_fixture', 'refunded'], ['pi_other', 'unknown']]) {
      const result = await observeCardPayment(booking, {
        settlement: true,
        fetchIntent: async (url, options) => {
          assert.equal(url.origin, 'https://api.stripe.com');
          assert.equal(options.headers.Authorization, 'Bearer rk_test_fixture');
          if (url.pathname.endsWith('/pi_fixture')) return Response.json(intent);
          assert.equal(url.searchParams.get('payment_intent'), 'pi_fixture');
          return Response.json({ object: 'list', has_more: false, data: [{ payment_intent: paymentIntent, currency: 'eur', amount: 12000, status: 'succeeded' }] });
        },
      });
      assert.deepEqual(result, { status: 'verified', funds: 'captured', refund: expected });
    }
  } finally {
    if (oldKey === undefined) delete process.env.NUITEE_API_KEY; else process.env.NUITEE_API_KEY = oldKey;
    if (oldRead === undefined) delete process.env.NUITEE_STRIPE_READ_KEY; else process.env.NUITEE_STRIPE_READ_KEY = oldRead;
  }
});

test('booking confirmation retains payment tracking until capture is independently observed', async () => {
  const confirmed = { ...booking, status: 'confirmed', paymentStatus: 'pending' };
  const pending = await recoverCardBooking(confirmed, { observe: authorized, bookings, now });
  assert.equal(pending.paymentStatus, undefined);
  assert.equal(pending.paymentReview.reason, 'payment_unverified');
  const paid = await recoverCardBooking(confirmed, {
    observe: async () => ({ status: 'verified', funds: 'captured', refund: 'none' }), bookings, now,
  });
  assert.equal(paid.paymentStatus, 'paid');
  assert.equal(paid.paymentReview, undefined);
});


test('ambiguous sandbox flight retry retains the last verified authorization for admin review', async t => {
  t.mock.method(TravelBooking, 'findOneAndUpdate', async (_filter, update) => ({
    ...flight, ...update.$set, bookingReplayCount: 1, async save() {},
  }));
  const apiKey = process.env.NUITEE_API_KEY;
  const nodeEnv = process.env.NODE_ENV;
  process.env.NUITEE_API_KEY = 'sand_fixture';
  process.env.NODE_ENV = 'test';
  t.after(() => {
    if (apiKey === undefined) delete process.env.NUITEE_API_KEY; else process.env.NUITEE_API_KEY = apiKey;
    if (nodeEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = nodeEnv;
  });
  const providerFetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('provider response unavailable'); });
  const flight = { ...booking, kind: 'flight', bookingDispatchAt: booking.bookingAttemptAt };
  const result = await recoverCardBooking(flight, {
    observe: authorized, refresh: async record => record, bookings, now,
    getFlightPrebook: async () => ({ data: [{
      prebookId: flight.prebookId, transactionId: flight.payment.transactionId, price: flight.total, currency: flight.currency,
    }] }),
  });
  assert.equal(result.status, 'processing');
  assert.equal(result.paymentReview.reason, 'booking_unresolved');
  assert.equal(result.paymentReview.funds, 'authorized');
  assert.equal(result.paymentReview.checkedAt, now);
  assert.equal(providerFetch.mock.callCount(), 1);
});
