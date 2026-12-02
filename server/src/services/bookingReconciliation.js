import { TravelBooking } from '../models/TravelBooking.js';
import { finalizeCardBooking, recoverCardBooking, refreshBooking } from './finalizeBooking.js';

export async function reconcileBookings({ bookings = TravelBooking, finalize = finalizeCardBooking, refresh = refreshBooking, recover = recoverCardBooking } = {}) {
  const now = Date.now();
  const [attempted, cards] = await Promise.all([
    bookings.find({
      kind: { $ne: 'flight' },
      bookingAttemptAt: { $lt: new Date(now - 150000) },
      $or: [
        { status: 'processing' },
        { status: 'confirmed', 'payment.method': 'card', $or: [
          { paymentStatus: 'pending' },
          { 'paymentReview.refund': { $in: ['pending', 'partial', 'failed'] } },
        ] },
        { status: 'failed', 'payment.method': 'card', 'paymentReview.refund': { $ne: 'refunded' }, 'paymentReview.funds': { $ne: 'canceled' } },
      ],
      $and: [{ $or: [
        { bookingRecoveryCheckedAt: null },
        { bookingRecoveryCheckedAt: { $lt: new Date(now - 60000) } },
      ] }],
    }).sort({ bookingRecoveryCheckedAt: 1, bookingAttemptAt: 1 }).limit(20),
    bookings.find({
      kind: { $ne: 'flight' },
      'payment.method': 'card',
      $and: [{ $or: [
        { cardCredentials: { $exists: true } },
        { cardCredentials: { $exists: false }, paymentExpiresAt: { $gte: new Date(now - 24 * 60 * 60000) } },
      ] }],
      'payment.terminalStatus': { $ne: 'canceled' },
      status: { $in: ['awaiting_payment', 'expired'] },
      bookingAttemptAt: null,
      $or: [
        { cardPaymentCheckedAt: null },
        { status: 'awaiting_payment', cardPaymentCheckedAt: { $lt: new Date(now - 15000) } },
        { status: 'expired', cardPaymentCheckedAt: { $lt: new Date(now - 300000) } },
      ],
    }).sort({ cardPaymentCheckedAt: 1 }).limit(20),
  ]);

  const reconcile = async (booking, action) => {
    try { await action(booking); }
    catch { console.warn(`Reservation reconciliation pending: ${booking.clientReference}`); }
  };
  // Keep verified cards moving even when an older supplier lookup is slow.
  await Promise.all([
    ...cards.map(booking => reconcile(booking, finalize)),
    ...attempted.map(booking => reconcile(booking, booking.payment?.method === 'card' ? recover : refresh)),
  ]);
}

export function startBookingReconciliation() {
  let running = false;
  const timer = setInterval(async () => {
    if (running) return;
    running = true;
    try { await reconcileBookings(); }
    catch { console.warn('Reservation reconciliation unavailable.'); }
    finally { running = false; }
  }, 15000);
  timer.unref();
  return () => clearInterval(timer);
}

// Flight status polling keeps the production interval and read-only behavior.
export function startFlightBookingReconciliation() {
  let running = false;
  const timer = setInterval(async () => {
    if (running) return;
    running = true;
    try {
      const flights = await TravelBooking.find({ kind: 'flight', status: 'processing', bookingAttemptAt: { $lt: new Date(Date.now() - 130000) } }).sort({ updatedAt: 1 }).limit(20);
      for (const flight of flights) {
        try { await refreshBooking(flight); }
        catch { console.warn(`Reservation reconciliation pending: ${flight.clientReference}`); }
      }
    } catch { console.warn('Flight reservation reconciliation unavailable.'); }
    finally { running = false; }
  }, 30000);
  timer.unref();
  return () => clearInterval(timer);
}
