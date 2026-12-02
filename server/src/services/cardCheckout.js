import { createHmac, randomUUID } from 'node:crypto';
import { CardCheckout } from '../models/CardCheckout.js';
import { TravelBooking } from '../models/TravelBooking.js';
import { hashBookingAccess } from './bookingAccess.js';
import { openCardCredentials } from './cardPaymentStatus.js';

const conflict = message => Object.assign(new Error(message), { statusCode: 409 });

export function checkoutGuestName(person) {
  return [person.firstName, person.lastName].map(name => name.toLowerCase().replace(/\s+/g, ' '));
}

export async function claimCardCheckout(retryKey, identity, { claims = CardCheckout, bookings = TravelBooking, legacyFilter } = {}) {
  // Older clients may open one session. Without a retry capability they cannot retrieve its secret.
  if (retryKey === undefined) retryKey = randomUUID();
  if (typeof retryKey !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(retryKey)) {
    throw Object.assign(new Error('A checkout retry key is required.'), { statusCode: 400 });
  }
  const secret = process.env.NUITEE_PAYMENT_STORAGE_KEY || process.env.NUITEE_API_KEY;
  if (!secret) throw new Error('Payment session storage is not configured.');
  const key = createHmac('sha256', secret).update('voyhaven-checkout-v1\0').update(JSON.stringify(identity)).digest('hex');
  const token = createHmac('sha256', retryKey).update(key).digest('hex');
  const access = { token, hash: hashBookingAccess(token) };

  for (let attempt = 0; attempt < 2; attempt++) {
    const lease = randomUUID();
    try {
      await claims.create({ _id: key, lease });
      const release = () => claims.deleteOne({ _id: key, lease });
      if (legacyFilter) {
        try {
          const legacy = await bookings.findOne({ ...legacyFilter, cardCheckoutKey: { $exists: false },
            'payment.method': 'card', 'payment.terminalStatus': { $ne: 'canceled' },
            status: { $in: ['awaiting_payment', 'processing', 'expired', 'failed'] } });
          if (legacy) throw conflict('An existing payment session must be resolved before trying again.');
        } catch (error) {
          await release();
          throw error;
        }
      }
      return { key, access, release };
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
    const prior = await claims.findById(key);
    const booking = await bookings.findOne({ cardCheckoutKey: key });
    if (!prior) continue;
    if (booking?.status === 'expired' && booking.payment?.terminalStatus === 'canceled') {
      const cleared = await bookings.updateOne({ _id: booking._id, status: 'expired', cardCheckoutKey: key }, { $unset: { cardCheckoutKey: '' } });
      if (cleared.modifiedCount !== 1) throw conflict('This checkout is being updated. Try again shortly.');
      await claims.deleteOne({ _id: key, lease: prior.lease });
      continue;
    }
    if (!booking && prior.createdAt < new Date(Date.now() - 5 * 60000)) {
      // No booking credentials were returned. A unique booking index still
      // protects against a delayed write from the previous claim owner.
      await claims.deleteOne({ _id: key, lease: prior.lease });
      continue;
    }
    if (!booking || booking.accessTokenHash !== access.hash) throw conflict('A payment session already exists or is being prepared for this checkout.');
    if (booking.status !== 'awaiting_payment' || booking.paymentExpiresAt <= new Date()) {
      throw conflict('This checkout can no longer accept payments. Check the reservation status before trying again.');
    }
    return { access, booking, credentials: openCardCredentials(booking.cardCredentials, booking.payment.transactionId) };
  }
  throw conflict('This checkout is being updated. Try again shortly.');
}

export function cardSessionResponse(booking, credentials, access, payload) {
  return {
    accessToken: access.token,
    booking: payload(booking),
    paymentSession: {
      secretKey: credentials.secretKey,
      publishableKey: credentials.publishableKey,
      environment: credentials.environment === 'sandbox' ? 'sandbox' : 'live',
      clientReference: booking.clientReference,
      amount: booking.total,
      currency: booking.currency,
    },
  };
}
