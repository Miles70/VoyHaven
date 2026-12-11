import assert from 'node:assert/strict';
import test from 'node:test';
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
