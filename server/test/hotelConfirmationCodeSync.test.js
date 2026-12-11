import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { TravelBooking } from '../src/models/TravelBooking.js';
import { dueHotelCodeFilter, hotelCodeNeedsArrivalCheck, syncDueHotelCodes } from '../src/services/hotelConfirmationCodeSync.js';
import { reservationSummary } from '../src/services/bookingState.js';
import { hotelConfirmationMessage } from '../src/services/hotelConfirmationEmail.js';

const now = new Date('2026-12-11T15:00:00Z');
const fixture = { _id: 'booking', kind: 'hotel', status: 'confirmed', paymentStatus: 'paid', clientReference: 'VH-1',
  providerBooking: { bookingId: 'NU-1', status: 'CONFIRMED', hotelConfirmationCode: '' },
  stay: { checkin: '2026-12-11', checkout: '2026-12-12' }, holder: { email: 'guest@example.test' },
  confirmationEmail: { state: 'accepted' }, payment: { method: 'card' } };

function model(booking = structuredClone(fixture)) {
  const writes = [];
  return { booking, writes, store: {
    findOneAndUpdate(filter, update) {
      assert.deepEqual(filter, dueHotelCodeFilter(now));
      return { select: async () => {
        if (booking.providerBooking.hotelConfirmationCode || booking.hotelCodeCheckAfter > now) return null;
        booking.hotelCodeCheckAfter = update.$set.hotelCodeCheckAfter;
        return booking;
      } };
    },
    async updateOne(filter, update) {
      assert.equal(filter.status, 'confirmed');
      assert.equal(filter.kind, 'hotel');
      assert.equal(filter['providerBooking.bookingId'], booking.providerBooking.bookingId);
      assert.deepEqual(filter['providerBooking.hotelConfirmationCode'], { $in: [null, ''] });
      writes.push(update);
      if (booking.status !== 'confirmed' || booking.providerBooking.hotelConfirmationCode) return;
      booking.providerBooking.hotelConfirmationCode = update.$set['providerBooking.hotelConfirmationCode'];
      delete booking.hotelCodeCheckAfter;
    },
  } };
}

const response = overrides => ({ data: {
  bookingId: 'NU-1', clientReference: 'VH-1', status: 'CONFIRMED', hotelConfirmationCode: ' HOTEL-81 ', ...overrides,
} });

test('late hotel code becomes visible in the existing reservation response without touching payment or first mail', async () => {
  const { booking, store, writes } = model();
  const firstMessage = hotelConfirmationMessage(booking, { from: 'booking@example.test' });
  assert.match(firstMessage.text, /Provider booking number: NU-1/);
  assert.match(firstMessage.text, /VoyHaven reference \(support\): VH-1/);
  assert.doesNotMatch(firstMessage.text, /Hotel confirmation code:/);
  assert.equal(hotelCodeNeedsArrivalCheck(booking, reservationSummary(booking.providerBooking), now), true);
  let lookups = 0;
  const lookup = async id => { assert.equal(id, 'NU-1'); lookups += 1; return response(); };
  await syncDueHotelCodes({ bookings: store, lookup, now });
  await syncDueHotelCodes({ bookings: store, lookup, now });
  assert.equal(lookups, 1);
  assert.deepEqual(writes, [{ $set: { 'providerBooking.hotelConfirmationCode': 'HOTEL-81' }, $unset: { hotelCodeCheckAfter: '' } }]);
  assert.equal(reservationSummary(booking.providerBooking).hotelConfirmationCode, 'HOTEL-81');
  assert.equal(hotelCodeNeedsArrivalCheck(booking, reservationSummary(booking.providerBooking), now), false);
  assert.deepEqual(booking.confirmationEmail, fixture.confirmationEmail);
  assert.deepEqual(booking.payment, fixture.payment);
  assert.equal(booking.paymentStatus, 'paid');
});

test('missing, wrong, cancelled and malformed supplier responses do not become hotel codes', async () => {
  for (const overrides of [{ bookingId: 'OTHER' }, { clientReference: 'VH-2' }, { status: 'CANCELLED' },
    { hotelConfirmationCode: '  ' }, { hotelConfirmationCode: 99 }, { hotelConfirmationCode: 'A\nB' }]) {
    const { booking, writes, store } = model();
    await syncDueHotelCodes({ bookings: store, lookup: async () => response(overrides), now });
    assert.deepEqual(writes, []);
    assert.equal(booking.providerBooking.hotelConfirmationCode, '');
    assert.equal(booking.hotelCodeCheckAfter.toISOString(), '2026-12-11T15:15:00.000Z');
  }
});

test('a concurrent cancellation cannot be overwritten by a late supplier response', async () => {
  const { booking, store } = model();
  const lookup = async () => { booking.status = 'cancelled'; return response(); };
  await syncDueHotelCodes({ bookings: store, lookup, now });
  assert.equal(booking.status, 'cancelled');
  assert.equal(booking.providerBooking.hotelConfirmationCode, '');
});

test('rate limiting stops the bounded batch and never retries on the same tick', async () => {
  const { booking, store, writes } = model();
  let lookups = 0;
  const lookup = async () => { lookups += 1; throw Object.assign(new Error('limited'), { upstreamStatus: 429 }); };
  await syncDueHotelCodes({ bookings: store, lookup, now });
  assert.equal(lookups, 1);
  assert.deepEqual(writes, []);
  assert.ok(booking.hotelCodeCheckAfter > now);
});

test('the worker uses checkout first, then an upcoming/recent check-in or stable recent metadata when checkout is unknown', {
  skip: process.env.GITHUB_ACTIONS !== 'true' && process.env.VOYHAVEN_TEST_LOCAL_MONGO !== '1',
}, async () => {
  // CI already runs Mongo 7. Use a unique, local-only database and mock all provider calls.
  const database = mongoose.createConnection('mongodb://127.0.0.1:27017', {
    dbName: `voyhaven_hotel_code_test_${randomUUID()}`,
    serverSelectionTimeoutMS: 5000,
    autoIndex: false,
  });
  try {
    await database.asPromise();
    const bookings = database.model('TravelBooking', TravelBooking.schema);
    const fresh = new Date('2026-12-07T12:00:00Z');
    const old = new Date('2026-08-01T12:00:00Z');
    const cases = [
      ['absent', {}, { createdAt: fresh }, true],
      ['blank', { checkout: '' }, { createdAt: fresh }, true],
      ['whitespace', { checkout: '   ' }, { createdAt: fresh }, true],
      ['null', { checkout: null }, { createdAt: fresh }, true],
      ['malformed', { checkout: 'not-a-date' }, { createdAt: fresh }, true],
      ['impossible', { checkout: '2026-02-30' }, { createdAt: fresh }, true],
      ['legacy-type', { checkout: 20261220 }, { createdAt: fresh }, true],
      ['upcoming', { checkin: '2027-02-20' }, { createdAt: old }, true],
      ['ongoing', { checkin: '2026-12-08' }, { createdAt: old }, true],
      ['ancient-checkin', { checkin: '2026-09-05' }, { createdAt: old }, false],
      ['checkin-impossible', { checkin: '2027-02-30' }, { createdAt: old }, false],
      ['late-confirmation', {}, { confirmationEmailQueuedAt: fresh, createdAt: old }, true],
      ['legacy-queue-null', {}, { confirmationEmailQueuedAt: null, createdAt: fresh }, true],
      ['known-ended', { checkout: '2026-12-05' }, { confirmationEmailQueuedAt: fresh, createdAt: fresh }, false],
      ['known-yesterday', { checkout: '2026-12-10' }, { createdAt: old }, true],
      ['ancient', {}, { createdAt: old, updatedAt: fresh }, false],
      ['metadata-missing', {}, { updatedAt: fresh }, false],
      ['legacy-stay-missing', undefined, { confirmationEmailQueuedAt: fresh }, true],
      ['already-coded', {}, { createdAt: fresh, providerBooking: { bookingId: 'NU-already-coded', hotelConfirmationCode: 'existing' } }, false],
      ['flight', {}, { kind: 'flight', createdAt: fresh }, false],
      ['not-due', {}, { createdAt: fresh, hotelCodeCheckAfter: new Date('2026-12-11T16:00:00Z') }, false],
      ['archived', {}, { createdAt: fresh, adminHiddenAt: fresh }, false],
    ];
    await bookings.collection.insertMany(cases.map(([id, stay, metadata]) => ({
      kind: 'hotel', status: 'confirmed', paymentStatus: 'paid', confirmationEmail: { state: 'accepted' },
      _id: new mongoose.Types.ObjectId(), clientReference: id, ...(stay ? { stay } : {}),
      providerBooking: { bookingId: `NU-${id}`, status: 'CONFIRMED', hotelConfirmationCode: '' },
      ...metadata,
    })));

    const calls = [];
    const lookup = async bookingId => {
      calls.push(bookingId);
      return { data: { bookingId, status: 'CONFIRMED', hotelConfirmationCode: `HOTEL-${bookingId}` } };
    };
    await syncDueHotelCodes({ bookings, lookup, now });
    assert.equal(calls.length, 4, 'preserve the four-lookup cap per tick');
    for (let tick = 0; tick < 5; tick += 1) await syncDueHotelCodes({ bookings, lookup, now });
    const expected = cases.filter(row => row[3]).map(([id]) => `NU-${id}`).sort();
    assert.deepEqual(calls.sort(), expected);
    assert.equal(await bookings.countDocuments({ 'providerBooking.hotelConfirmationCode': /^HOTEL-/ }), expected.length);
    assert.equal(await bookings.countDocuments({ status: 'confirmed', paymentStatus: 'paid', 'confirmationEmail.state': 'accepted' }), cases.length);
  } finally {
    if (database.readyState === 1) await database.dropDatabase();
    await database.close();
  }
});
