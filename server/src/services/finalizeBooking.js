import { observeCardPayment, readCardPaymentStatus } from './cardPaymentStatus.js';
import { reservationSummary } from './bookingState.js';
import { TravelBooking } from '../models/TravelBooking.js';
import { bookNuiteeTransaction, bookNuiteeAccount, bookNuiteeFlight, findNuiteeBooking, getNuiteeFlightBooking, getNuiteeFlightPrebook } from './nuiteeApi.js';
import { providerBookingData, confirmedProviderBooking, publicReservation } from './bookingState.js';
export function bookingPayload(b) {
  return { id: b.clientReference, clientReference: b.clientReference, kind: b.kind || 'hotel', flight: b.flight || {}, stay: b.stay || {}, status: b.status, paymentStatus: b.paymentStatus, total: b.total, currency: b.currency,
    payment: b.payment?.method === 'card' ? { method: 'card', provider: 'nuitee' } : b.payment || {},
    customer: { fullName: `${b.holder?.firstName || ''} ${b.holder?.lastName || ''}`.trim(), email: b.holder?.email || '' }, reservation: reservationSummary(b.providerBooking, b.kind) };
}
async function applyResult(b, result) {
  const kind = b.kind || 'hotel'; const data = providerBookingData(result, kind);
  b.providerBooking = publicReservation(result, kind);
  const providerStatus = String(data.status).toUpperCase();
  b.status = confirmedProviderBooking(result, kind) ? 'confirmed'
    : b.payment?.method === 'card' && ['FAILED', 'CANCELED', 'CANCELLED', 'REJECTED'].includes(providerStatus) ? 'failed'
    : 'processing';
  const card = b.payment?.method === 'card';
  if (!card && (b.status === 'confirmed' || ['completed', 'succeeded'].includes(data.paymentStatus))) b.paymentStatus = 'paid';
  if (b.status === 'confirmed') {
    b.paymentExpiresAt = null;
    b.failureReason = '';
    if (!card || b.paymentStatus === 'paid') {
      b.cardCredentials = undefined;
      b.paymentReview = undefined;
    }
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
  if (booking.status === 'confirmed' || booking.bookingAttemptAt || booking.status === 'failed') return booking;
  if (booking.payment?.terminalStatus === 'canceled') return booking;
  const status = await readStatus(booking, { legacySecret });
  if (status === 'verified') return finalize(booking);

  const set = { cardPaymentCheckedAt: new Date() };
  const expired = booking.paymentExpiresAt && booking.paymentExpiresAt <= set.cardPaymentCheckedAt;
  if (status === 'unverified' && expired) {
    set.paymentReview = { reason: 'payment_unverified', funds: 'unknown', refund: 'unknown', checkedAt: set.cardPaymentCheckedAt };
  }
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
  if (status === 'canceled') update.$unset = { cardCredentials: '', paymentReview: '' };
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
  const claimed = await TravelBooking.findOneAndUpdate({ _id: b._id, bookingAttemptAt: null, status: { $in: cardVerified ? ['awaiting_payment', 'expired'] : ['awaiting_payment', 'processing'] }, 'payment.terminalStatus': { $ne: 'canceled' } }, { $set: { bookingAttemptAt: new Date(), status: 'processing', ...(cardVerified ? { cardPaymentCheckedAt: new Date(), bookingDispatchAt: null } : {}) }, $unset: { adminHiddenAt: '', adminArchiveBatch: '' } }, { new: true });
  if (!claimed) return TravelBooking.findById(b._id);
  if (cardVerified) return dispatchCardBooking(claimed);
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

const recoveryDelayMs = 150000;

async function dispatchCardBooking(booking, { replay = false, observation, bookings = TravelBooking, submit = submitCardBooking } = {}) {
  const now = new Date();
  const filter = { _id: booking._id, status: 'processing', bookingAttemptAt: booking.bookingAttemptAt };
  const update = { $set: { bookingDispatchAt: now, bookingAttemptAt: now } };
  if (replay) {
    // Match the exact previously observed attempt. Missing legacy counters
    // match zero replays, and each claimed retry increments atomically.
    filter.bookingReplayCount = booking.bookingReplayCount ?? null;
    update.$inc = { bookingReplayCount: 1 };
  } else {
    filter.bookingDispatchAt = { $type: 'null' };
  }
  const claimed = await bookings.findOneAndUpdate(filter, update, { new: true });
  if (!claimed) return bookings.findById(booking._id);
  try {
    return await applyResult(claimed, await submit(claimed));
  } catch (error) {
    const failed = error.upstreamStatus === 410;
    claimed.status = failed ? 'failed' : 'processing';
    claimed.failureReason = String(error.message).slice(0, 500);
    claimed.paymentReview = {
      reason: failed ? 'booking_failed' : 'booking_unresolved',
      funds: observation?.funds || claimed.paymentReview?.funds || 'unknown',
      refund: observation?.refund || claimed.paymentReview?.refund || 'unknown',
      checkedAt: observation?.checkedAt || claimed.paymentReview?.checkedAt || now,
    };
    await claimed.save();
    return claimed;
  }
}

function submitCardBooking(booking) {
  if (booking.kind === 'flight') return bookNuiteeFlight(booking.prebookId, booking.payment.transactionId);
  return bookNuiteeTransaction({
    prebookId: booking.prebookId,
    clientReference: booking.clientReference,
    holder: booking.holder,
    guests: booking.guests,
    transactionId: booking.payment.transactionId,
  });
}

export async function recoverCardBooking(booking, {
  observe = observeCardPayment,
  refresh = refreshBooking,
  getFlightPrebook = getNuiteeFlightPrebook,
  dispatch = dispatchCardBooking,
  bookings = TravelBooking,
  now = new Date(),
} = {}) {
  const filter = { _id: booking._id, status: booking.status, bookingAttemptAt: booking.bookingAttemptAt };
  const payment = await observe(booking, { settlement: true });

  if (booking.status === 'processing') {
    if (booking.bookingDispatchAt === null && payment.status === 'verified' &&
        (payment.funds === 'authorized' || (payment.funds === 'captured' && payment.refund === 'none'))) return dispatch(booking, { observation: { ...payment, checkedAt: now } });
    if (booking.bookingDispatchAt !== null) {
      try {
        const result = await refresh(booking);
        if (result.status === 'confirmed') {
          filter.status = 'confirmed';
          if (result.paymentStatus === 'paid') return result;
        }
        if (result.status === 'failed') filter.status = 'failed';
        if (booking.kind === 'flight' && result.status === 'processing' &&
            !booking.providerBooking?.bookingId && (booking.bookingReplayCount || 0) < 2 &&
            Number(booking.bookingAttemptAt) <= Number(now) - recoveryDelayMs &&
            payment.funds === 'authorized') {
          const { data } = await getFlightPrebook(booking.prebookId);
          const prebook = Array.isArray(data) ? data[0] : data;
          if (prebook?.prebookId === booking.prebookId && prebook.transactionId === booking.payment.transactionId &&
              Number(prebook.price) === booking.total && prebook.currency === booking.currency) {
            if (prebook.booking?.bookingId) {
              return bookings.findOneAndUpdate(filter, {
                $set: { 'flight.providerBookingId': prebook.booking.bookingId, bookingRecoveryCheckedAt: now },
              }, { new: true });
            }
            // Nuitée documents idempotent flight book calls for this same prebook.
            return dispatch(booking, { replay: true, observation: { ...payment, checkedAt: now } });
          }
        }
      } catch {
        // Read failure is an ambiguous outcome. Leave it visible for follow-up.
      }
    }
  }

  const funds = payment.funds === 'unknown' ? booking.paymentReview?.funds || 'unknown' : payment.funds;
  const refund = !payment.refund || payment.refund === 'unknown' ? booking.paymentReview?.refund || 'unknown' : payment.refund;
  const reason = booking.status === 'failed' ? 'booking_failed'
    : booking.status === 'confirmed' ? 'payment_unverified' : 'booking_unresolved';
  const update = { bookingRecoveryCheckedAt: now, paymentReview: { reason, funds, refund, checkedAt: now } };
  if (booking.status === 'confirmed' && payment.funds === 'captured' && ['none', 'unknown'].includes(refund)) {
    return bookings.findOneAndUpdate(filter, {
      $set: { bookingRecoveryCheckedAt: now, paymentStatus: 'paid' },
      $unset: { cardCredentials: '', paymentReview: '' },
    }, { new: true });
  }
  if (payment.funds === 'captured' && refund !== 'refunded') update.paymentStatus = 'paid';
  if (refund === 'refunded') update.paymentStatus = 'failed';
  if (payment.funds === 'canceled' && booking.paymentStatus !== 'paid') update.paymentStatus = 'failed';
  return bookings.findOneAndUpdate(filter, { $set: update }, { new: true });
}
