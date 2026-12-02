import { getNuiteeFlightPrebook, getNuiteeHotelPrebook, getNuiteeStatus } from './nuiteeApi.js';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

const zeroDecimal = new Set('BIF CLP DJF GNF JPY KMF KRW MGA PYG RWF VND VUV XAF XOF XPF'.split(' '));
const threeDecimal = new Set('BHD JOD KWD OMR TND'.split(' '));

function encryptionKey() {
  const secret = process.env.NUITEE_PAYMENT_STORAGE_KEY || process.env.NUITEE_API_KEY;
  if (!secret) throw new Error('Payment session storage is not configured.');
  return createHash('sha256').update('voyhaven-card-payment-v1\0').update(secret).digest();
}

export function sealCardCredentials(credentials, transactionId) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), nonce);
  cipher.setAAD(Buffer.from(transactionId));
  const data = Buffer.concat([cipher.update(JSON.stringify(credentials)), cipher.final()]);
  return Buffer.concat([nonce, cipher.getAuthTag(), data]).toString('base64url');
}

export function openCardCredentials(sealed, transactionId) {
  const bytes = Buffer.from(sealed, 'base64url');
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), bytes.subarray(0, 12));
  decipher.setAAD(Buffer.from(transactionId));
  decipher.setAuthTag(bytes.subarray(12, 28));
  return JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]));
}

export function stripeCredentials(data, environment) {
  const { secretKey, transactionId } = data;
  const publishableKey = data.publishableKey || process.env.NUITEE_STRIPE_PUBLISHABLE_KEY || '';
  const prefix = environment === 'production' ? 'pk_live_' : 'pk_test_';
  const intentId = typeof secretKey === 'string' && secretKey.match(/^(pi_[a-zA-Z0-9]+)_secret_.+$/)?.[1];
  if (typeof transactionId !== 'string' || !transactionId.trim() || !intentId ||
      (transactionId.startsWith('pi_') && transactionId !== intentId) ||
      (typeof publishableKey !== 'string' || !publishableKey.startsWith(prefix))) {
    throw Object.assign(new Error('Payment verification credentials are unavailable.'), { statusCode: 503 });
  }
  return { secretKey, publishableKey, environment, intentId };
}

export function stripeMinorAmount(total, currency) {
  const scale = zeroDecimal.has(currency) ? 1 : threeDecimal.has(currency) ? 1000 : 100;
  const units = Number(total) * scale;
  const rounded = Math.round(units);
  if (!Number.isSafeInteger(rounded) || rounded <= 0 || Math.abs(units - rounded) > 1e-6) return null;
  if (threeDecimal.has(currency) && rounded % 10 !== 0) return null;
  if (['ISK', 'UGX'].includes(currency) && rounded % 100 !== 0) return null;
  return rounded;
}

export function classifyCardIntent(intent, booking, environment) {
  const amount = stripeMinorAmount(booking.total, booking.currency);
  if (!amount || intent?.id !== (booking.payment.stripeIntentId || booking.payment.transactionId) || intent.object !== 'payment_intent' ||
      (intent.livemode !== undefined && intent.livemode !== (environment === 'production')) || intent.currency !== booking.currency.toLowerCase() ||
      intent.amount !== amount) return 'unverified';
  if (intent.status === 'canceled') return 'canceled';
  if (intent.status === 'succeeded' && (intent.amount_received === undefined || intent.amount_received === amount)) return 'verified';
  // Stripe's publishable-key response can omit capture and received amounts.
  if (intent.status === 'requires_capture' && (intent.amount_capturable === undefined || intent.amount_capturable === amount)) return 'verified';
  return 'pending';
}

async function lookupCardCredentials(booking, environment, legacySecret) {
  const { transactionId } = booking.payment;
  if (booking.cardCredentials) return openCardCredentials(booking.cardCredentials, transactionId);
  if (legacySecret && booking.kind !== 'flight' && /^pi_[a-zA-Z0-9]+$/.test(transactionId)) return stripeCredentials({ transactionId, secretKey: legacySecret }, environment);
  if (!booking.prebookId) return null;
  const getPrebook = booking.kind === 'flight' ? getNuiteeFlightPrebook : getNuiteeHotelPrebook;
  const { data } = await getPrebook(booking.prebookId);
  const prebook = Array.isArray(data) ? data[0] : data;
  if (prebook?.transactionId !== transactionId || Number(prebook.price) !== booking.total || prebook.currency !== booking.currency) return null;
  return stripeCredentials(prebook, environment);
}

export async function observeCardPayment(booking, { fetchIntent = fetch, legacySecret, settlement = false } = {}) {
  const { transactionId } = booking.payment;
  const environment = getNuiteeStatus().environment;
  const unknown = { status: 'unverified', funds: 'unknown' };
  if (environment === 'unconfigured') return unknown;
  const readKey = process.env.NUITEE_STRIPE_READ_KEY || '';
  const mode = environment === 'production' ? 'live' : 'test';
  const privileged = settlement && readKey.startsWith(`rk_${mode}_`);
  try {
    const credentials = privileged ? null : await lookupCardCredentials(booking, environment, legacySecret);
    if (!privileged && credentials?.environment !== environment) return unknown;
    const intentId = booking.payment.stripeIntentId || credentials?.intentId || transactionId;
    if (!/^pi_[a-zA-Z0-9]+$/.test(intentId) || (credentials?.intentId && credentials.intentId !== intentId)) return unknown;
    const stripeBooking = { total: booking.total, currency: booking.currency, payment: { stripeIntentId: intentId } };
    const url = new URL('https://api.stripe.com/v1/payment_intents/' + encodeURIComponent(intentId));
    if (credentials) url.searchParams.set('client_secret', credentials.secretKey);
    const headers = { Authorization: 'Bearer ' + (privileged ? readKey : credentials.publishableKey) };
    const get = async url => {
      const response = await fetchIntent(url, { headers, signal: AbortSignal.timeout(8000), redirect: 'error' });
      if (!response.ok) throw new Error('Stripe lookup unavailable.');
      return response.json();
    };
    const intent = await get(url);
    const status = classifyCardIntent(intent, stripeBooking, environment);
    if (status === 'unverified') return unknown;
    if (status === 'canceled') return { status, funds: 'canceled' };
    if (status !== 'verified') return { status, funds: 'pending' };
    if (privileged && intent.status === 'succeeded' && intent.amount_received !== stripeMinorAmount(booking.total, booking.currency)) return unknown;
    if (intent.status === 'requires_capture') return { status, funds: 'authorized' };
    if (!settlement) return { status, funds: 'captured' };
    if (!privileged) return { status, funds: 'captured', refund: 'unknown' };

    const refundsURL = new URL('https://api.stripe.com/v1/refunds');
    refundsURL.searchParams.set('payment_intent', intentId);
    refundsURL.searchParams.set('limit', '100');
    try {
      const list = await get(refundsURL);
      return { status, funds: 'captured', refund: refundStatus(list, stripeBooking) };
    } catch {
      return { status, funds: 'captured', refund: 'unknown' };
    }
  } catch {
    return unknown;
  }
}

export function refundStatus(list, booking) {
  const expected = stripeMinorAmount(booking.total, booking.currency);
  if (!expected || list?.object !== 'list' || list.has_more !== false || !Array.isArray(list.data)) return 'unknown';
  if (list.data.some(row => row?.payment_intent !== (booking.payment.stripeIntentId || booking.payment.transactionId) ||
      row.currency !== booking.currency.toLowerCase() || !Number.isSafeInteger(row.amount) || row.amount <= 0 ||
      !['succeeded', 'pending', 'requires_action', 'failed', 'canceled'].includes(row.status))) return 'unknown';
  const total = list.data.reduce((sum, row) => sum + (row.status === 'succeeded' ? row.amount : 0), 0);
  if (total > expected) return 'unknown';
  if (total === expected) return 'refunded';
  if (list.data.some(row => ['pending', 'requires_action'].includes(row.status))) return 'pending';
  if (total) return 'partial';
  return list.data.length ? 'failed' : 'none';
}

export async function readCardPaymentStatus(booking, options) {
  return (await observeCardPayment(booking, options)).status;
}
