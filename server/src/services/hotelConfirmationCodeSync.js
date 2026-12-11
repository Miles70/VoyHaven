import { TravelBooking } from '../models/TravelBooking.js';
import { getNuiteeHotelBooking, getNuiteeStatus } from './nuiteeApi.js';

const minute = 60_000;
const dayMs = 24 * 60 * minute;
const unknownDatesWindowMs = 30 * dayMs;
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

// Stay dates are ISO calendar strings. Accept only real dates in the stored format;
// any malformed legacy value is unknown, not an ended or upcoming stay.
function calendarDate(path) {
  const format = '%Y-%m-%d';
  return {
    $let: {
      vars: { date: { $cond: [
        { $eq: [{ $type: path }, 'string'] },
        { $dateFromString: { dateString: path, format, onError: null, onNull: null } },
        null,
      ] } },
      in: { $cond: [
        { $eq: [{ $dateToString: { date: '$$date', format, onNull: null } }, path] },
        '$$date',
        null,
      ] },
    },
  };
}

function dueStayDate(now) {
  const earliest = new Date(`${day(Number(now) - dayMs)}T00:00:00.000Z`);
  const recent = new Date(Number(now) - unknownDatesWindowMs);
  const recentCalendarDay = new Date(`${day(Number(recent))}T00:00:00.000Z`);
  return {
    $let: {
      vars: {
        checkout: calendarDate('$stay.checkout'),
        checkin: calendarDate('$stay.checkin'),
        // Queued on provider confirmation and never overwritten by the code worker.
        // Legacy records may have only the immutable creation time.
        confirmedAt: { $ifNull: ['$confirmationEmailQueuedAt', '$createdAt'] },
      },
      in: { $cond: [
        { $ne: ['$$checkout', null] },
        { $gte: ['$$checkout', earliest] },
        { $or: [
          { $gte: ['$$checkin', recentCalendarDay] },
          { $and: [
            { $eq: [{ $type: '$$confirmedAt' }, 'date'] },
            { $gte: ['$$confirmedAt', recent] },
            { $lte: ['$$confirmedAt', now] },
          ] },
        ] },
      ] },
    },
  };
}

export function dueHotelCodeFilter(now) {
  return {
    kind: 'hotel',
    status: 'confirmed',
    adminHiddenAt: { $exists: false },
    $expr: dueStayDate(now),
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
