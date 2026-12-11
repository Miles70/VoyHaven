import { TravelBooking } from '../models/TravelBooking.js';
import { getNuiteeHotelBooking, getNuiteeStatus } from './nuiteeApi.js';

const minute = 60_000;
const intervalMs = minute;
const batchSize = 4;

// Calendar dates are property-local. Keep the previous UTC day eligible for western time zones.
const day = timestamp => new Date(timestamp).toISOString().slice(0, 10);

export function hotelCodeNeedsArrivalCheck(booking, reservation, now = Date.now()) {
  const checkin = booking.stay?.checkin;
  // Flag nearby property dates conservatively across time zones. This is not a check-in failure.
  return (booking.kind || 'hotel') === 'hotel' && booking.status === 'confirmed'
    && !String(reservation?.hotelConfirmationCode || '').trim()
    && typeof checkin === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(checkin)
    && checkin >= day(Number(now) - 24 * 60 * minute) && checkin <= day(Number(now) + 24 * 60 * minute);
}

export function dueHotelCodeFilter(now) {
  return {
    kind: 'hotel',
    status: 'confirmed',
    adminHiddenAt: { $exists: false },
    'stay.checkout': { $gte: day(Number(now) - 24 * 60 * minute) },
    'providerBooking.bookingId': { $type: 'string', $ne: '' },
    'providerBooking.hotelConfirmationCode': { $in: [null, ''] },
    $or: [
      { hotelCodeCheckAfter: null },
      { hotelCodeCheckAfter: { $lte: now } },
    ],
  };
}

export async function syncDueHotelCodes({
  bookings = TravelBooking, lookup = getNuiteeHotelBooking, now = new Date(),
} = {}) {
  const retry = new Date(Number(now) + 15 * minute);
  for (let slot = 0; slot < batchSize; slot += 1) {
    // Advance the per-record retry time before the lookup so multiple workers cannot claim the same row.
    const booking = await bookings.findOneAndUpdate(
      dueHotelCodeFilter(now),
      { $set: { hotelCodeCheckAfter: retry } },
      { sort: { hotelCodeCheckAfter: 1, 'stay.checkin': 1, _id: 1 }, new: true, timestamps: false },
    ).select('_id clientReference providerBooking');
    if (!booking) break;
    const providerId = booking.providerBooking.bookingId;
    let result;
    try {
      result = await lookup(providerId);
    } catch (error) {
      // Stop this batch on rate limiting or a provider/configuration failure; try again on a later tick.
      if (!error?.upstreamStatus || error.upstreamStatus === 429 || error.upstreamStatus === 401
        || error.upstreamStatus === 403 || error.upstreamStatus >= 500) break;
      continue;
    }
    const data = result?.data;
    const code = typeof data?.hotelConfirmationCode === 'string' ? data.hotelConfirmationCode.trim() : '';
    if (data?.bookingId !== providerId || (data.clientReference && data.clientReference !== booking.clientReference)
      || String(data.status).toUpperCase() !== 'CONFIRMED' || !code || code.length > 200
      || [...code].some(character => { const point = character.charCodeAt(0); return point < 32 || point === 127; })) continue;

    // Save one field only, and only while the same reservation is still confirmed and missing its code.
    await bookings.updateOne({
      _id: booking._id, kind: 'hotel', status: 'confirmed', adminHiddenAt: { $exists: false },
      'providerBooking.bookingId': providerId,
      'providerBooking.hotelConfirmationCode': { $in: [null, ''] },
    }, {
      $set: { 'providerBooking.hotelConfirmationCode': code },
      $unset: { hotelCodeCheckAfter: '' },
    }, { timestamps: false });
  }
}

export function startHotelConfirmationCodeSync() {
  let running = false;
  const timer = setInterval(async () => {
    if (running || getNuiteeStatus().environment === 'unconfigured') return;
    running = true;
    try {
      await syncDueHotelCodes();
    } catch (error) {
      console.warn(`Hotel confirmation code sync: ${error?.name || 'Error'}`);
    } finally {
      running = false;
    }
  }, intervalMs);
  timer.unref();
  return () => clearInterval(timer);
}
