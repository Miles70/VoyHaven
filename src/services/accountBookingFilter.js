// Offset-free provider times are local to the destination. Without its zone,
// wait until the time has passed even in UTC−12, independent of the viewer.
function journeyEnd(booking) {
  const flight = booking.kind === 'flight';
  const value = flight ? booking.flight?.segments?.at(-1)?.arrivalTime : booking.stay?.checkout;
  if (typeof value !== 'string') return NaN;
  const match = /^(\d{4}-\d{2}-\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/i.exec(value);
  if (!match) return NaN;
  const day = Date.parse(match[1] + 'T00:00:00Z');
  if (!Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== match[1]) return NaN;
  if (value.length === 10) return day + 36 * 3600000;
  return match[2] ? Date.parse(value) : Date.parse(value + 'Z') + 12 * 3600000;
}

export function classifyBooking(b, now) {
  const provider = String(b.reservation?.status || '').trim().toUpperCase();
  if (['CANCELLED', 'CANCELED'].includes(provider) || (b.kind === 'flight' && provider === 'CANCELLED_WITH_CHARGES')) return { group: 'cancelled', status: 'cancelled' };
  if (provider === 'EXPIRED') return { group: 'cancelled', status: 'expired' };
  if (provider === 'FAILED' || b.status === 'failed' || b.paymentStatus === 'failed') return { group: 'cancelled', status: 'failed' };
  if (b.status === 'expired') return { group: 'cancelled', status: 'expired' };
  if (provider === 'CONFIRMED' && b.reservation?.bookingId && b.status === 'confirmed') {
    if (journeyEnd(b) <= now) return { group: 'past', status: 'completed' };
    return { group: 'active', status: 'confirmed' };
  }
  if (b.status === 'awaiting_payment' && ['unpaid', 'pending'].includes(b.paymentStatus) && !provider) {
    if (Date.parse(b.paymentExpiresAt) <= now) return { group: 'cancelled', status: 'expired' };
    return { group: 'active', status: 'awaiting_payment' };
  }
  return { group: 'active', status: 'processing' };
}
