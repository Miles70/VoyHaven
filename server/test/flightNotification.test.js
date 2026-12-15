import assert from 'node:assert/strict';
import test from 'node:test';
import { TravelBooking } from '../src/models/TravelBooking.js';
import { flightNotification } from '../src/services/flightNotification.js';
import { bookingPayload } from '../src/services/finalizeBooking.js';
import { publicBooking } from '../src/routes/account.js';
import { adminBooking } from '../src/routes/admin.js';
import { flightLabel } from '../../src/services/flightStatus.js';
import { classifyBooking } from '../../src/services/accountBookingFilter.js';
import { supportedLanguages } from '../../shared/languages.js';

const ticketData = { confirmationId: 'T123', ticketedAt: '2026-10-02T00:00:00Z' };
const flight = { _id: 'local', kind: 'flight', status: 'processing', paymentStatus: 'paid', providerBooking: { bookingId: 'flight-1', status: 'PENDING_CONFIRMATION' } };

test('paid is not ticketed on account, admin and booking detail; both ticket fields required', () => {
  for (const serialize of [publicBooking, adminBooking, bookingPayload]) {
    for (const [status, ticket, expected] of [
      ['CREATED', null, 'processing'], ['PENDING_CONFIRMATION', ticketData, 'processing'],
      ['CONFIRMED', { ticketedAt: ticketData.ticketedAt }, 'processing'],
      ['CONFIRMED', { confirmationId: 'T123' }, 'processing'],
      ['CONFIRMED', ticketData, 'confirmed'], ['CANCELLED', ticketData, 'failed'],
      ['CANCELLED_WITH_CHARGES', null, 'failed'],
    ]) {
      const view = serialize({ ...flight, status: 'confirmed', providerBooking: { bookingId: 'flight-1', status, ticketData: ticket } });
      assert.equal(view.status, expected);
      assert.equal(view.paymentStatus, 'paid');
      assert.equal(classifyBooking(view, Date.now()).status, expected === 'failed' ? 'cancelled' : expected);
      for (const lang of supportedLanguages) assert.ok(flightLabel(view, lang));
      assert.equal(flightLabel(view, 'tr') === 'Bilet kesildi', expected === 'confirmed');
    }
  }
});

test('authenticated flight notifications read GET only, ignore duplicates, stale events and wrong environment', async t => {
  const env = { ...process.env };
  t.after(() => { process.env = env; });
  process.env.NUITEE_API_KEY = 'sand_fixture';
  process.env.NUITEE_FLIGHT_WEBHOOK_TOKEN = 'fixture';
  let row = structuredClone(flight), gets = 0, writes = 0;
  let state = 'PENDING_CONFIRMATION';
  t.mock.method(TravelBooking, 'findOne', async q => {
    assert.equal(q.kind, 'flight');
    assert.equal(q.$or[0]['providerBooking.bookingId'], 'flight-1');
    return q.status.$in.includes(row.status) ? structuredClone(row) : null;
  });
  t.mock.method(TravelBooking, 'findOneAndUpdate', async (q, update) => {
    assert.equal(q.status, row.status);
    assert.equal(q.updatedAt, row.updatedAt);
    return row = { ...row, ...update.$set, updatedAt: ++writes };
  });
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.method, 'GET');
    assert.ok(new URL(url).pathname.endsWith('/flights/bookings/flight-1'));
    gets++;
    return Response.json({ data: { booking: { bookingId: 'flight-1', status: state, ticketData: state === 'CONFIRMED' ? ticketData : null } } });
  });
  const send = (name, token = 'fixture', sandbox = true) => flightNotification({
    get: () => token, body: { event_name: 'flight.book.' + name, sandbox,
      request: JSON.stringify({ bookingId: 'flight-1' }),
      response: JSON.stringify({ status: 'CONFIRMED', ticketData }) },
  }, { sendStatus: n => n });
  assert.equal(await send('confirmed', 'wrong'), 401);
  assert.equal(await send('confirmed', 'fixture', false), 400);
  assert.equal(gets, 0);
  assert.equal(await send('confirmed'), 204);
  assert.equal(row.status, 'processing');
  assert.equal(writes, 0);
  state = 'CONFIRMED';
  await send('confirmed'); await send('confirmed'); await send('pending.confirmation');
  assert.equal(row.status, 'confirmed');
  assert.equal(writes, 1);
  state = 'CANCELLED_WITH_CHARGES';
  await send('cancelled'); await send('confirmed');
  assert.equal(writes, 2);
  assert.equal(row.providerBooking.status, state);
  assert.equal(row.status, 'failed');
  assert.equal(gets, 5);
});
