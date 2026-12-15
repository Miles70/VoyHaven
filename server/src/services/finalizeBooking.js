import { reservationSummary, visibleBookingStatus, flightState } from './bookingState.js';
import { TravelBooking } from '../models/TravelBooking.js';
import { bookNuiteeTransaction, bookNuiteeAccount, bookNuiteeFlight, findNuiteeBooking, getNuiteeFlightBooking } from './nuiteeApi.js';
import { providerBookingData, confirmedProviderBooking, publicReservation } from './bookingState.js';
export function bookingPayload(b) {
  return { id: b.clientReference, clientReference: b.clientReference, kind: b.kind || 'hotel', flight: b.flight || {}, stay: b.stay || {}, status: visibleBookingStatus(b), paymentStatus: b.paymentStatus, total: b.total, currency: b.currency,
    payment: b.payment?.method === 'card' ? { method: 'card', provider: 'nuitee' } : b.payment || {},
    customer: { fullName: `${b.holder?.firstName || ''} ${b.holder?.lastName || ''}`.trim(), email: b.holder?.email || '' }, reservation: reservationSummary(b.providerBooking, b.kind) };
}
async function applyFlightResult(b, result, { notification = false, fromBook = false } = {}) {
  const data = providerBookingData(result, 'flight');
  const current = reservationSummary(b.providerBooking, 'flight');
  const next = publicReservation(result, 'flight');
  const providerStatus = String(data.status || '').trim().toUpperCase();
  // A Book response is provisional until the provider GET verifies ticketing.
  const status = fromBook && providerStatus === 'CONFIRMED' ? 'processing' : flightState(next);
  if (b.status === 'confirmed' && status === 'processing') return b;
  if (b.status === 'confirmed' && status === 'confirmed' && visibleBookingStatus(b) === 'confirmed') return b;
  const paid = ['completed', 'succeeded', 'paid'].includes(String(data.paymentStatus || '').trim().toLowerCase());
  const paidStatus = b.paymentStatus === 'paid' || paid;
  if (notification && current.status === next.status && b.status === status && (!paid || b.paymentStatus === 'paid')) return b;
  const update = {
    $set: {
      status,
      providerBooking: {
        ...next,
        status: next.status || current.status,
        bookingRef: next.bookingRef || current.bookingRef,
        airlineLocators: next.airlineLocators.length ? next.airlineLocators : current.airlineLocators || [],
        ticketData: next.ticketData || current.ticketData || null,
      },
      ...(paidStatus ? { paymentStatus: 'paid' } : {}),
      ...(status !== 'processing' || paidStatus ? { paymentExpiresAt: null } : {}),
      ...(status === 'confirmed' ? { failureReason: '' } : {}),
      ...(status === 'failed' ? { failureReason: `Nuitée flight status: ${providerStatus}` } : {}),
    },
    ...(b.status === 'processing' && (status === 'confirmed' || paidStatus) ? { $unset: { adminHiddenAt: '', adminArchiveBatch: '' } } : {}),
  };
  // Compare the observed row version so a delayed GET cannot overwrite newer booking evidence.
  const saved = await TravelBooking.findOneAndUpdate(
    { _id: b._id, status: b.status, ...(b.updatedAt ? { updatedAt: b.updatedAt } : {}) },
    update, { new: true },
  );
  return saved || TravelBooking.findById(b._id);
}

async function applyResult(b, result) {
  if (b.kind === 'flight') return applyFlightResult(b, result, { fromBook: true });
  const kind = b.kind || 'hotel'; const data = providerBookingData(result, kind);
  b.providerBooking = publicReservation(result, kind);
  b.status = confirmedProviderBooking(result, kind) ? 'confirmed' : 'processing';
  if (b.status === 'confirmed' || ['completed', 'succeeded'].includes(data.paymentStatus)) b.paymentStatus = 'paid';
  if (b.status === 'confirmed') {
    b.paymentExpiresAt = null;
    b.failureReason = '';
    // Persist the queue marker with the supplier confirmation. Delivery owns
    // the separate confirmationEmail state, so stale saves cannot reset it.
    if (kind === 'hotel' && !b.confirmationEmailQueuedAt) b.confirmationEmailQueuedAt = new Date();
  }
  if (b.status === 'confirmed' || b.paymentStatus === 'paid') {
    b.adminHiddenAt = undefined; b.adminArchiveBatch = undefined;
    // A concurrent admin removal may have set these paths after this document
    // was read. Force $unset even when the in-memory values were already absent.
    b.markModified?.('adminHiddenAt'); b.markModified?.('adminArchiveBatch');
  }
  await b.save(); return b;
}
export async function refreshBooking(b, { notification = false } = {}) {
  const checkTicket = b.kind === 'flight' && b.status === 'confirmed' &&
    (notification || visibleBookingStatus(b) !== 'confirmed');
  if (b.status !== 'processing' && !checkTicket) return b;
  const kind = b.kind || 'hotel';
  let result;
  if (kind === 'flight') {
    const savedId = reservationSummary(b.providerBooking, 'flight').bookingId;
    // Let the initial POST finish before looking up a prebook-only ID.
    if (!savedId && b.bookingAttemptAt && Date.now() - b.bookingAttemptAt < 130000) return b;
    const id = savedId || b.flight?.providerBookingId;
    if (!id) return b;
    result = await getNuiteeFlightBooking(id);
    if (providerBookingData(result, kind).bookingId !== id) {
      throw Object.assign(new Error('Flight booking ID mismatch during reconciliation.'), { statusCode: 502 });
    }
  } else {
    const payload = await findNuiteeBooking(b.clientReference);
    const found = payload?.data?.find?.(item => item.clientReference === b.clientReference);
    if (!found) return b;
    result = { data: found };
  }
  return kind === 'flight' ? applyFlightResult(b, result, { notification }) : applyResult(b, result);
}
export async function finalizeBooking(b) {
  if (b.status === 'confirmed' || (b.kind === 'flight' && ['failed', 'expired'].includes(b.status))) return b;
  if (b.bookingAttemptAt) return refreshBooking(b);
  const claimed = await TravelBooking.findOneAndUpdate({ _id: b._id, bookingAttemptAt: null, status: { $in: ['awaiting_payment', 'processing'] } }, { $set: { bookingAttemptAt: new Date(), status: 'processing' }, $unset: { adminHiddenAt: '', adminArchiveBatch: '' } }, { new: true });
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
    if (claimed.kind === 'flight') {
      const current = await TravelBooking.findOneAndUpdate(
        { _id: claimed._id, status: 'processing', ...(claimed.updatedAt ? { updatedAt: claimed.updatedAt } : {}) },
        { $set: { status: claimed.status, bookingAttemptAt: claimed.bookingAttemptAt, failureReason: claimed.failureReason } },
        { new: true },
      );
      if (!current) return TravelBooking.findById(claimed._id);
    } else await claimed.save();
    if (claimed.status === 'processing') return claimed;
    throw error;
  }
}
