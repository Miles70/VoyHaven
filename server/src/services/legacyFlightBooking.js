import { TravelBooking } from '../models/TravelBooking.js';
import { bookNuiteeFlight, getNuiteeFlightBooking } from './nuiteeApi.js';
import { providerBookingData, confirmedProviderBooking, publicReservation } from './bookingState.js';
async function applyResult(b, result) {
  const kind = b.kind || 'hotel'; const data = providerBookingData(result, kind);
  b.providerBooking = publicReservation(result, kind);
  b.status = confirmedProviderBooking(result, kind) ? 'confirmed' : 'processing';
  if (b.status === 'confirmed' || ['completed', 'succeeded'].includes(data.paymentStatus)) b.paymentStatus = 'paid';
  if (b.status === 'confirmed') { b.paymentExpiresAt = null; b.failureReason = ''; }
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
  const id = b.providerBooking?.bookingId || b.flight?.providerBookingId;
  if (!id) return b;
  const result = await getNuiteeFlightBooking(id);
  return applyResult(b, result);
}
export async function finalizeBooking(b) {
  if (b.status === 'confirmed') return b;
  if (b.bookingAttemptAt) return refreshBooking(b);
  const claimed = await TravelBooking.findOneAndUpdate({ _id: b._id, bookingAttemptAt: null, status: { $in: ['awaiting_payment', 'processing'] } }, { $set: { bookingAttemptAt: new Date(), status: 'processing' }, $unset: { adminHiddenAt: '', adminArchiveBatch: '' } }, { new: true });
  if (!claimed) return TravelBooking.findById(b._id);
  try {
    const result = await bookNuiteeFlight(claimed.prebookId, claimed.payment.transactionId);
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
