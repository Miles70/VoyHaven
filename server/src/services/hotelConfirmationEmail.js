import { randomUUID } from 'node:crypto';
import { TravelBooking } from '../models/TravelBooking.js';

const retryWindowMs = 23 * 60 * 60 * 1000;
const leaseMs = 2 * 60 * 1000;
const emailPattern = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const unknown = 'See your reservation details or contact support.';

function money(value, currency) {
  if (value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) || !/^[A-Z]{3}$/.test(currency || '')) return null;
  return new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'code' }).format(Number(value));
}

export function hotelConfirmationMessage(booking, { from, supportEmail, supportPhone }) {
  const stay = booking.stay || {};
  const terms = booking.rateTerms || {};
  const rooms = terms.conditions?.rooms || [];
  const reference = booking.providerBooking?.bookingId || booking.clientReference;
  const guests = (booking.guests || []).map(g => [g.firstName, g.lastName].filter(Boolean).join(' ')).filter(Boolean);
  const policies = rooms.flatMap(room => [
    ...(room.refundability === 'nonRefundable' ? ['Non-refundable rate.'] : []),
    ...(room.cancellationPolicies || []).map(p => {
      const charge = p.amount === 0 ? 'No fee' : (p.unit === 'amount' ? money(p.amount, p.currency) : null);
      return [p.from ? `From ${p.from}` : '', charge].filter(Boolean).join(' · ');
    }).filter(Boolean),
  ]);
  const support = [supportEmail, supportPhone, 'https://voyhaven.com/support'].filter(Boolean).join(' · ');
  const fields = [
    ...(booking.providerBooking?.bookingId ? [['Provider booking number', booking.providerBooking.bookingId]] : []),
    ['VoyHaven reference (support)', booking.clientReference],
    ...(booking.providerBooking?.hotelConfirmationCode ? [['Hotel confirmation code', booking.providerBooking.hotelConfirmationCode]] : []),
    ['Hotel', stay.hotelName || terms.hotelId || stay.hotelId || unknown],
    ['Check-in', terms.checkin || stay.checkin || unknown],
    ['Check-out', terms.checkout || stay.checkout || unknown],
    ['Room type', rooms.map(r => r.roomName).filter(Boolean).join(', ') || unknown],
    ['Guests', guests.join(', ') || [booking.holder?.firstName, booking.holder?.lastName].filter(Boolean).join(' ') || unknown],
    ['Booking total', money(booking.total, booking.currency) || unknown],
    ...(booking.payment?.method === 'card' ? [] : [
      ['Payment status', booking.paymentStatus === 'paid' ? 'Paid' : 'Payment verification pending'],
    ]),
    ['Cancellation terms', [...new Set([...policies, terms.bookingConditions].filter(Boolean))].join('\n') || unknown],
    ['Support', support],
  ];
  return {
    from,
    to: [booking.holder.email],
    ...(supportEmail ? { reply_to: supportEmail } : {}),
    subject: `VoyHaven hotel booking confirmed · ${String(reference).replace(/[\r\n]/g, ' ')}`,
    text: ['Your hotel reservation is confirmed.', '', ...fields.map(([label, value]) => `${label}: ${value}`), '', 'View the latest reservation details and download your PDF from My Reservations: https://voyhaven.com/account'].join('\n'),
    html: `<!doctype html><html lang="en"><body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,sans-serif;color:#14233c"><div style="max-width:620px;margin:auto;background:#fff;padding:28px;border-radius:12px"><table role="presentation" style="border-collapse:separate"><tr><td bgcolor="#14233c" style="background-color:#14233c;border-radius:8px;padding:8px 10px;color:#fff"><img src="https://voyhaven.com/brand/voyhaven-horizontal-v3.png" width="180" alt="VoyHaven" style="display:block;max-width:100%;height:auto"></td></tr></table><h1 style="font-size:26px">Your hotel reservation is confirmed</h1><table style="width:100%;border-collapse:collapse;table-layout:fixed">${fields.map(([label, value]) => `<tr><th style="width:36%;text-align:left;vertical-align:top;padding:8px;overflow-wrap:anywhere;word-wrap:break-word;border-bottom:1px solid #e2e8f0">${escape(label)}</th><td style="vertical-align:top;padding:8px;overflow-wrap:anywhere;word-wrap:break-word;border-bottom:1px solid #e2e8f0">${escape(value).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table><p><a href="https://voyhaven.com/account" style="color:#214d99">My Reservations and PDF</a></p><p><a href="https://voyhaven.com/support" style="color:#214d99">Contact VoyHaven support</a></p></div></body></html>`,
  };
}

export async function deliverHotelConfirmation(booking, {
  bookings = TravelBooking, fetchMail = fetch, configuration, now = new Date(),
} = {}) {
  const { apiKey, from } = configuration;
  const previous = booking.confirmationEmail || {};
  const lease = randomUUID();
  const firstAttemptAt = previous.firstAttemptAt || now;
  const filter = { _id: booking._id, kind: { $ne: 'flight' }, status: 'confirmed', confirmationEmailQueuedAt: { $type: 'date' },
    'confirmationEmail.state': { $in: [null, 'queued'] },
    'confirmationEmail.firstAttemptAt': previous.firstAttemptAt || null,
    $or: [{ 'confirmationEmail.leaseUntil': null }, { 'confirmationEmail.leaseUntil': { $lte: now } }] };
  if (Number(now) - Number(firstAttemptAt) >= retryWindowMs || !emailPattern.test(booking.holder?.email || '')) {
    await bookings.updateOne(filter, { $set: { 'confirmationEmail.state': 'review' }, $unset: { 'confirmationEmail.payload': '' } });
    return;
  }

  const payload = previous.payload || hotelConfirmationMessage(booking, { ...configuration, from });
  // Persist the exact request before sending. Retries reuse it and its idempotency key.
  const claimed = await bookings.findOneAndUpdate(filter, { $set: {
    'confirmationEmail.state': 'queued',
    'confirmationEmail.firstAttemptAt': firstAttemptAt,
    'confirmationEmail.lease': lease,
    'confirmationEmail.leaseUntil': new Date(Number(now) + leaseMs),
    'confirmationEmail.payload': payload,
  } }, { returnDocument: 'after' });
  if (!claimed) return;
  const ownership = { _id: booking._id, 'confirmationEmail.lease': lease };
  let messageId;
  let permanentFailure = false;
  try {
    const response = await fetchMail('https://api.resend.com/emails', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000),
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json',
        'Idempotency-Key': `voyhaven/hotel-confirmation/${booking._id}` },
      body: JSON.stringify(claimed.confirmationEmail.payload),
    });
    if (response.ok) messageId = (await response.json())?.id;
    else permanentFailure = response.status >= 400 && response.status < 500 && ![408, 409, 429].includes(response.status);
  } catch { /* Ambiguous transport outcome is retried with the original key. */ }
  if (!messageId && !permanentFailure) return;
  await bookings.updateOne(ownership, {
    $set: { 'confirmationEmail.state': messageId ? 'accepted' : 'review',
      ...(messageId ? { 'confirmationEmail.messageId': messageId, 'confirmationEmail.acceptedAt': new Date() } : {}) },
    $unset: { 'confirmationEmail.payload': '', 'confirmationEmail.lease': '', 'confirmationEmail.leaseUntil': '' },
  });
}

export function startHotelConfirmationEmails() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.VOYHAVEN_CONFIRMATION_FROM?.trim();
  if (!apiKey || !from) return () => {};
  let running = false;
  const timer = setInterval(async () => {
    if (running) return;
    running = true;
    try {
      const now = new Date();
      const bookings = await TravelBooking.find({ kind: { $ne: 'flight' }, status: 'confirmed', confirmationEmailQueuedAt: { $type: 'date' },
        'confirmationEmail.state': { $in: [null, 'queued'] },
        $or: [{ 'confirmationEmail.leaseUntil': null }, { 'confirmationEmail.leaseUntil': { $lte: now } }] })
        .sort({ confirmationEmailQueuedAt: 1 }).limit(5);
      const configuration = { apiKey, from, supportEmail: process.env.VOYHAVEN_SUPPORT_EMAIL?.trim() || '', supportPhone: process.env.VOYHAVEN_SUPPORT_PHONE?.trim() || '' };
      for (const booking of bookings) await deliverHotelConfirmation(booking, { configuration, now: new Date() });
    } catch { console.warn('Hotel confirmation email processing will retry.'); }
    finally { running = false; }
  }, 15000);
  timer.unref();
  return () => clearInterval(timer);
}
