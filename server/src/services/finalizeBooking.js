import { readCardPaymentStatus } from './cardPaymentStatus.js';
import { reservationSummary } from './bookingState.js';
import { TravelBooking } from '../models/TravelBooking.js';
import { bookNuiteeTransaction, bookNuiteeAccount, bookNuiteeFlight, findNuiteeBooking, getNuiteeFlightBooking } from './nuiteeApi.js';
import { providerBookingData, confirmedProviderBooking, publicReservation } from './bookingState.js';
export function bookingPayload(b) {
  return { id: b.clientReference, clientReference: b.clientReference, kind: b.kind || 'hotel', flight: b.flight || {}, stay: b.stay || {}, status: b.status, paymentStatus: b.paymentStatus, total: b.total, currency: b.currency,
    payment: b.payment?.method === 'card' ? { method: 'card', provider: 'nuitee' } : b.payment || {},
    customer: { fullName: `${b.holder?.firstName || ''} ${b.holder?.lastName || ''}`.trim(), email: b.holder?.email || '' }, reservation: reservationSummary(b.providerBooking, b.kind) };
}
async function applyResult(b, result) {
  const kind = b.kind || 'hotel'; const data = providerBookingData(result, kind);
  b.providerBooking = publicReservation(result, kind);
  b.status = confirmedProviderBooking(result, kind) ? 'confirmed' : 'processing';
  if (b.status === 'confirmed' || ['completed', 'succeeded'].includes(data.paymentStatus)) b.paymentStatus = 'paid';
  if (b.status === 'confirmed') {
    b.paymentExpiresAt = null;
    b.failureReason = '';
    b.cardCredentials = undefined;
  }
  if (b.status === 'confirmed' || b.paymentStatus === 'paid') {
    b.adminHiddenAt = undefined; b.adminArchiveBatch = undefined;
    // A concurrent admin removal may have set these paths after this document
    // was read. Force $unset even when the in-memory values were already absent.
    b.markModified?.('adminHiddenAt'); b.markModified?.('adminArchiveBatch');
  }
  await b.save(); return b;
}
export async function refreshBooking(b) {
  if (b.status !== 'processing') return b;
  const kind = b.kind || 'hotel';
  let result;
  if (kind === 'flight') {
    const id = b.providerBooking?.bookingId || b.flight?.providerBookingId;
    if (!id) return b;
    result = await getNuiteeFlightBooking(id);
  } else {
    const payload = await findNuiteeBooking(b.clientReference);
    const found = payload?.data?.find?.(item => item.clientReference === b.clientReference);
    if (!found) return b;
    result = { data: found };
  }
  return applyResult(b, result);
}
export async function finalizeCardBooking(booking, {
  legacySecret,
  readStatus = readCardPaymentStatus,
  finalize = finalizeVerifiedBooking,
  bookings = TravelBooking,
} = {}) {
  if (booking.payment?.method !== 'card') throw new Error('Card payment is required.');
  if (booking.status === 'confirmed' || booking.bookingAttemptAt) {
    return booking.status === 'processing' ? refreshBooking(booking) : booking;
  }
  if (booking.payment?.terminalStatus === 'canceled') return booking;
  const status = await readStatus(booking, { legacySecret });
  if (status === 'verified') return finalize(booking);

  const set = { cardPaymentCheckedAt: new Date() };
  if (status === 'canceled') {
    set.status = 'expired';
    set.paymentStatus = 'failed';
    set['payment.terminalStatus'] = 'canceled';
  } else if (booking.paymentExpiresAt && booking.paymentExpiresAt <= set.cardPaymentCheckedAt) {
    // A local timeout does not prove there was no payment. Keep polling and
    // keep the original checkout locked until Stripe reports cancellation.
    set.status = 'expired';
  }
  const update = { $set: set };
  if (status === 'canceled') update.$unset = { cardCredentials: '' };
  return await bookings.findOneAndUpdate({
    _id: booking._id,
    status: { $in: ['awaiting_payment', 'expired'] },
    bookingAttemptAt: null,
    'payment.terminalStatus': { $ne: 'canceled' },
  }, update, { new: true }) || await bookings.findById(booking._id);
}

export async function finalizeBooking(booking) {
  if (booking.payment?.method === 'card') return finalizeCardBooking(booking);
  return finalizeVerifiedBooking(booking);
}

async function finalizeVerifiedBooking(b) {
  const cardVerified = b.payment?.method === 'card';
  if (b.status === 'confirmed') return b;
  if (b.bookingAttemptAt) return refreshBooking(b);
  const claimed = await TravelBooking.findOneAndUpdate({ _id: b._id, bookingAttemptAt: null, status: { $in: cardVerified ? ['awaiting_payment', 'expired'] : ['awaiting_payment', 'processing'] }, 'payment.terminalStatus': { $ne: 'canceled' } }, { $set: { bookingAttemptAt: new Date(), status: 'processing', ...(cardVerified ? { cardPaymentCheckedAt: new Date() } : {}) }, $unset: { adminHiddenAt: '', adminArchiveBatch: '' } }, { new: true });
  if (!claimed) return TravelBooking.findById(b._id);
  try {
    const result = claimed.kind === 'flight' ? await bookNuiteeFlight(claimed.prebookId, claimed.payment.transactionId)
      : claimed.payment?.method === 'card' ? await bookNuiteeTransaction({ prebookId: claimed.prebookId, clientReference: claimed.clientReference, holder: claimed.holder, guests: claimed.guests, transactionId: claimed.payment.transactionId })
      : await bookNuiteeAccount({ prebookId: claimed.prebookId, clientReference: claimed.clientReference, holder: claimed.holder, guests: claimed.guests });
    return await applyResult(claimed, result);
  } catch (error) {
    claimed.failureReason = String(error.message).slice(0, 500);
    // An uncertain network response may have created a reservation upstream.
    // Keep the attempt marker and reconcile instead of submitting another booking.
    if (error.upstreamStatus === 400 && /payment.*not completed|payment.*not successful/i.test(error.message)) {
      claimed.status = 'awaiting_payment'; claimed.bookingAttemptAt = null;
    } else if (error.upstreamStatus === 410) { claimed.status = 'failed'; }
    await claimed.save();
    if (claimed.status === 'processing') return claimed;
    throw error;
  }
}
