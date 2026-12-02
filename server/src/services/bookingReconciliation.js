import { TravelBooking } from '../models/TravelBooking.js';
import { finalizeCardBooking, refreshBooking } from './finalizeBooking.js';

export async function reconcileBookings({ bookings = TravelBooking, finalize = finalizeCardBooking, refresh = refreshBooking } = {}) {
  const now = Date.now();
  const [attempted, cards] = await Promise.all([
    bookings.find({ status: 'processing', bookingAttemptAt: { $lt: new Date(now - 130000) } })
      .sort({ updatedAt: 1 }).limit(20),
    bookings.find({
      'payment.method': 'card',
      cardCredentials: { $exists: true },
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
    ...attempted.map(booking => reconcile(booking, refresh)),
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
