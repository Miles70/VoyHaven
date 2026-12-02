import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { optionalCustomer } from '../middleware/customerAuth.js';
import { TravelBooking } from '../models/TravelBooking.js';
import { assertBookingReady, verifyNuiteeFlight, prebookNuiteeFlight } from '../services/nuiteeApi.js';
import { validateFlightPassengers } from '../services/flightPassengers.js';
import { requireBookingAccess } from '../services/bookingAccess.js';
import { finalizeCardBooking, bookingPayload } from '../services/finalizeBooking.js';
import { claimCardCheckout, cardSessionResponse, checkoutGuestName } from '../services/cardCheckout.js';
import { stripeCredentials, sealCardCredentials, stripeMinorAmount } from '../services/cardPaymentStatus.js';

export const flightBookingsRouter = Router();
const checkoutLimiter = rateLimit({ windowMs: 600000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false });

flightBookingsRouter.use((_req, res, next) => { res.set('Cache-Control', 'private, no-store'); next(); });
const bad = message => Object.assign(new Error(message), { statusCode: 400 });

export function flightPriceChange(accepted, total, currency) {
  if (Number(accepted.acceptedTotal) === total && accepted.acceptedCurrency === currency) return null;
  return { code: 'PRICE_CHANGED', message: 'Uçuş fiyatı güncellendi. Yeni fiyatı kontrol edip tekrar devam et.', total, currency };
}

flightBookingsRouter.post('/checkout', checkoutLimiter, optionalCustomer, async (req, res) => {
  const status = assertBookingReady();
  const { offerId } = req.body;
  if (typeof offerId !== 'string' || !offerId.trim() || offerId.length > 20000) throw bad('Geçerli bir uçuş seç.');
  const verified = await verifyNuiteeFlight(offerId);
  const journey = verified?.data?.[0]?.journey;
  if (!journey?.segments?.length) throw bad('Uçuş artık mevcut değil. Yeniden ara.');
  const { contact, passengers } = validateFlightPassengers(req.body, journey);

  const guestNames = passengers.map(person => [...checkoutGuestName(person), person.birthday].join('\u001f')).sort();
  const legs = journey.segments.map(({ originCode, destinationCode, departureTime, arrivalTime }) => [originCode, destinationCode, departureTime, arrivalTime]);
  const itinerary = legs.every(leg => leg.every(Boolean)) ? legs : offerId;
  const claim = await claimCardCheckout(req.body.retryKey, ['flight', itinerary, contact.email.toLowerCase(), guestNames], {
    legacyFilter: { kind: 'flight', offerId, 'holder.email': contact.email.toLowerCase() },
  });
  if (claim.booking) {
    const change = flightPriceChange(req.body, claim.booking.total, claim.booking.currency);
    if (change) return res.status(409).json(change);
    return res.status(200).json(cardSessionResponse(claim.booking, claim.credentials, claim.access, bookingPayload));
  }

  let saving = false;
  try {
    const payload = await prebookNuiteeFlight({ offerId, contact, passengers });
    const data = payload?.data?.[0];
    const total = Number(data?.price);
    const currency = data?.currency;
    if (!data?.prebookId || !/^[A-Z]{3}$/.test(currency || '') || !stripeMinorAmount(total, currency)) {
      throw Object.assign(new Error('Uçuş ödeme oturumu oluşturulamadı.'), { statusCode: 502 });
    }
    const change = flightPriceChange(req.body, total, currency);
    if (change) {
      await claim.release();
      return res.status(409).json(change);
    }
    const credentials = stripeCredentials(data, status.environment);
    const holder = { firstName: contact.firstName, lastName: contact.lastName, email: contact.email, phone: `+${contact.phoneCountryCode}${contact.phoneNumber}` };
    const sealed = sealCardCredentials(credentials, data.transactionId);
    saving = true;
    const booking = await TravelBooking.create({
      kind: 'flight',
      customerId: req.customer?._id || null,
      accessTokenHash: claim.access.hash,
      cardCheckoutKey: claim.key,
      cardCredentials: sealed,
      clientReference: `TRV-AIR-${randomBytes(12).toString('hex').toUpperCase()}`,
      offerId,
      prebookId: data.prebookId,
      holder,
      guests: passengers.map(p => ({ firstName: p.firstName, lastName: p.lastName, email: contact.email })),
      total,
      currency,
      paymentStatus: 'pending',
      flight: { segments: journey.segments, baggage: journey.baggage, terms: journey.terms, providerBookingId: data.booking?.bookingId || '' },
      payment: { method: 'card', provider: 'nuitee', transactionId: data.transactionId, stripeIntentId: credentials.intentId },
      paymentExpiresAt: new Date(Date.now() + 15 * 60000),
    });
    return res.status(201).json(cardSessionResponse(booking, credentials, claim.access, bookingPayload));
  } catch (error) {
    if (!saving) await claim.release().catch(() => {});
    throw error;
  }
});

flightBookingsRouter.post('/:reference/finalize', checkoutLimiter, optionalCustomer, async (req, res) => {
  const booking = await TravelBooking.findOne({ clientReference: req.params.reference, kind: 'flight' });
  if (!booking) return res.status(404).json({ message: 'Uçuş rezervasyonu bulunamadı.' });
  requireBookingAccess(req, booking);
  res.json({ booking: bookingPayload(await finalizeCardBooking(booking, { legacySecret: req.body?.legacySecret })) });
});
