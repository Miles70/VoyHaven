import { flightNotification } from '../services/flightNotification.js';
import crypto from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { optionalCustomer } from '../middleware/customerAuth.js';
import { TravelBooking } from '../models/TravelBooking.js';
import { assertBookingReady, verifyNuiteeFlight, prebookNuiteeFlight } from '../services/nuiteeApi.js';
import { validateFlightPassengers } from '../services/flightPassengers.js';
import { createBookingAccess, requireBookingAccess } from '../services/bookingAccess.js';
import { finalizeBooking, bookingPayload } from '../services/finalizeBooking.js';
export const flightBookingsRouter = Router();
const checkoutLimiter = rateLimit({ windowMs: 600000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false });

flightBookingsRouter.use((req, res, next) => { res.set('Cache-Control', 'private, no-store'); next(); });
flightBookingsRouter.post('/webhook', rateLimit({ windowMs: 60000, limit: 120 }), flightNotification);
const bad = message => Object.assign(new Error(message), { statusCode: 400 });
const validPrice = price => Number.isFinite(Number(price?.total)) && Number(price.total) > 0 && /^[A-Z]{3}$/.test(price.currency);
const samePrice = (price, accepted) => Number(price.total) === Number(accepted.total) && price.currency === accepted.currency;
function priceChanged(res, price, verifiedPrice) {
  return res.status(409).json({
    code: 'PRICE_CHANGED',
    message: 'Uçuş fiyatı güncellendi. Yeni fiyatı kontrol edip tekrar devam et.',
    total: Number(price.total),
    currency: price.currency,
    verifiedPrice: { total: Number(verifiedPrice.total), currency: verifiedPrice.currency },
  });
}
flightBookingsRouter.post('/checkout', checkoutLimiter, optionalCustomer, async (req, res) => {
  const status = assertBookingReady();
  if (status.environment === 'sandbox' && !status.sandboxBookingEnabled) return res.sendStatus(503);
  const offerId = req.body?.offerId;
  if (typeof offerId !== 'string' || !offerId.trim() || offerId.length > 20000) throw bad('Geçerli bir uçuş seç.');
  let verified;
  try {
    verified = await verifyNuiteeFlight(offerId);
  } catch (error) {
    if (error.code === 'OFFER_EXPIRED') return res.status(410).json({ code: error.code });
    throw error;
  }
  const journey = verified?.data?.[0]?.journey;
  if (!journey?.segments?.length) throw bad('Uçuş artık mevcut değil. Yeniden ara.');
  const { contact, passengers } = validateFlightPassengers(req.body, journey);
  // Require explicit acceptance of the latest verified total before holding a seat.
  const price = journey.pricing?.display;
  if (!validPrice(price)) return res.status(502).json({ code: 'FLIGHT_UNAVAILABLE' });
  const accepted = { total: req.body.acceptedTotal, currency: req.body.acceptedCurrency };
  if (!samePrice(price, req.body.verifiedPrice || accepted)) return priceChanged(res, price, price);
  const pricedOfferId = journey.offerId || offerId;
  const payload = await prebookNuiteeFlight({ offerId: pricedOfferId, contact, passengers });
  const data = payload?.data?.[0];
  const prebookPrice = { total: data?.price, currency: data?.currency };
  if (!validPrice(prebookPrice)) return res.status(502).json({ code: 'FLIGHT_UNAVAILABLE' });
  if (!samePrice(prebookPrice, accepted)) return priceChanged(res, prebookPrice, price);
  // LiteAPI can omit the public Stripe key from a valid flight prebook.
  const publishableKey = data?.publishableKey ?? process.env.NUITEE_STRIPE_PUBLISHABLE_KEY?.trim();
  if (!data?.prebookId || !data?.transactionId || !data?.secretKey || !publishableKey?.startsWith(status.environment === 'sandbox' ? 'pk_test_' : 'pk_live_')) {
    throw Object.assign(new Error('Uçuş ödeme oturumu oluşturulamadı.'), { statusCode: 502 });
  }
  const access = createBookingAccess();
  const holder = { firstName: contact.firstName, lastName: contact.lastName, email: contact.email, phone: `+${contact.phoneCountryCode}${contact.phoneNumber}` };
  const booking = await TravelBooking.create({ kind: 'flight', customerId: req.customer?._id || null, accessTokenHash: access.hash, clientReference: `TRV-AIR-${crypto.randomBytes(12).toString('hex').toUpperCase()}`, offerId: pricedOfferId, prebookId: data.prebookId, holder,
    guests: passengers.map(p => ({ firstName: p.firstName, lastName: p.lastName, email: contact.email })), total: Number(data.price), currency: data.currency, paymentStatus: 'pending',
    flight: { segments: journey.segments, baggage: journey.baggage, terms: journey.terms, providerBookingId: data.booking?.bookingId || "" }, payment: { method: 'card', provider: 'nuitee', transactionId: data.transactionId }, paymentExpiresAt: new Date(Date.now() + 15 * 60000) });
  res.status(201).json({ accessToken: access.token, booking: bookingPayload(booking), paymentSession: { clientReference: booking.clientReference, secretKey: data.secretKey, publishableKey, amount: Number(data.price), currency: data.currency, environment: status.environment === 'sandbox' ? 'sandbox' : 'live' } });
});
flightBookingsRouter.post('/:reference/finalize', checkoutLimiter, optionalCustomer, async (req, res) => {
  const booking = await TravelBooking.findOne({ clientReference: req.params.reference, kind: 'flight' });
  if (!booking) return res.status(404).json({ message: 'Uçuş rezervasyonu bulunamadı.' });
  requireBookingAccess(req, booking);
  res.json({ booking: bookingPayload(await finalizeBooking(booking)) });
});
