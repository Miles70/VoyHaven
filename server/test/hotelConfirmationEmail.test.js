import assert from 'node:assert/strict';
import test from 'node:test';
import { deliverHotelConfirmation, hotelConfirmationMessage } from '../src/services/hotelConfirmationEmail.js';

const from = 'VoyHaven <booking@example.test>';
const configuration = { from, apiKey: 'fixture', supportEmail: 'support@example.test' };
const snapshot = {
  _id: 'fixture', clientReference: 'VH-1', kind: 'hotel', status: 'confirmed', paymentStatus: 'pending',
  holder: { email: 'guest@example.test' }, guests: [{ firstName: 'A&B', lastName: 'Guest' }],
  stay: { hotelName: '<Hotel>', checkin: '2027-01-01', checkout: '2027-01-02' },
  rateTerms: { conditions: { rooms: [{ roomName: 'Double', refundability: 'nonRefundable' }] } },
  providerBooking: { bookingId: 'NU-1' }, total: 30, currency: 'USD', confirmationEmail: { state: 'queued' },
};
const now = new Date('2026-12-02T12:00Z');

test('hotel confirmation preserves booking details and does not imply an unverified payment', () => {
  const message = hotelConfirmationMessage(snapshot, configuration);
  assert.match(message.subject, /NU-1/);
  assert.match(message.html, /voyhaven-horizontal/);
  assert.match(message.html, /&lt;Hotel&gt;/);
  assert.match(message.html, /A&amp;B Guest/);
  for (const expected of ['Double', '2027-01-01', '2027-01-02', 'USD', 'Non-refundable', 'support@example.test', 'Payment verification pending']) {
    assert.ok(message.text.includes(expected), expected);
  }
});

test('a provider failure leaves the reservation confirmed and retry uses the same email payload and key', async () => {
  const booking = structuredClone(snapshot);
  booking.confirmationEmailQueuedAt = now;
  booking.confirmationEmail = undefined;
  const requests = [];
  let locked = false;
  const apply = update => {
    booking.confirmationEmail ??= {};
    for (const [path, value] of Object.entries(update.$set || {})) booking.confirmationEmail[path.split('.').at(-1)] = value;
    for (const path of Object.keys(update.$unset || {})) delete booking.confirmationEmail[path.split('.').at(-1)];
  };
  const bookings = {
    async findOneAndUpdate(filter, update) {
      assert.equal(filter.status, 'confirmed');
      assert.deepEqual(filter.confirmationEmailQueuedAt, { $type: 'date' });
      assert.deepEqual(filter['confirmationEmail.state'], { $in: [null, 'queued'] });
      if (locked) return null;
      locked = true;
      apply(update);
      return booking;
    },
    async updateOne(_filter, update) { apply(update); },
  };
  const fetchMail = async (_url, request) => {
    requests.push([request.headers['Idempotency-Key'], request.body]);
    if (requests.length === 1) throw new Error('Connection lost after request');
    return Response.json({ id: 'message-id' });
  };
  const opts = { bookings, configuration, now, fetchMail };
  await Promise.all([deliverHotelConfirmation(booking, opts), deliverHotelConfirmation(booking, opts)]);
  assert.equal(requests.length, 1);
  assert.equal(booking.status, 'confirmed');
  assert.equal(booking.confirmationEmail.state, 'queued');
  locked = false;
  await deliverHotelConfirmation(booking, { ...opts, now: new Date(+now + 120001), configuration: { ...configuration, from: 'Changed sender' } });
  assert.deepEqual(requests[0], requests[1]);
  assert.equal(booking.confirmationEmail.state, 'accepted');
  assert.equal(booking.confirmationEmail.payload, undefined);
});

test('an expired idempotency window goes to manual review without resending', async () => {
  const booking = structuredClone(snapshot);
  booking.confirmationEmail.firstAttemptAt = new Date(+now - 24 * 3600000);
  let state;
  await deliverHotelConfirmation(booking, { configuration, now, fetchMail: () => assert.fail('unexpected resend'),
    bookings: { async updateOne(_filter, update) { state = update.$set['confirmationEmail.state']; } } });
  assert.equal(state, 'review');
  assert.equal(booking.status, 'confirmed');
});
