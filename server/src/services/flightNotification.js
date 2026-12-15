import { timingSafeEqual } from 'node:crypto';
import { TravelBooking } from '../models/TravelBooking.js';
import { getNuiteeStatus } from './nuiteeApi.js';
import { refreshBooking } from './finalizeBooking.js';

const events = new Set(['flight.book.created', 'flight.book.pending.confirmation', 'flight.book.confirmed', 'flight.book.cancelled']);
function decode(value) {
  if (typeof value !== 'string') return value;
  try { return JSON.parse(value); } catch { return null; }
}

// Configure a separate Nuitée Authentication Token per environment.
// Notifications are hints only. Never execute book, finalize or payment here.
export async function flightNotification(req, res) {
  const token = process.env.NUITEE_FLIGHT_WEBHOOK_TOKEN;
  if (!token) return res.sendStatus(503);
  const supplied = Buffer.from(req.get('authorization') || '');
  const expected = Buffer.from(token);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return res.sendStatus(401);
  const { event_name, sandbox, request, response } = req.body || {};
  if (!events.has(event_name)) return res.sendStatus(204);
  const { environment } = getNuiteeStatus();
  if (environment === 'unconfigured' || sandbox !== (environment === 'sandbox')) return res.sendStatus(400);
  const payload = decode(response);
  const data = Array.isArray(payload?.data) ? payload.data[0] : payload?.data ?? payload;
  const id = data?.booking?.bookingId || data?.bookingId || decode(request)?.bookingId;
  if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,120}$/.test(id)) return res.sendStatus(400);
  const b = await TravelBooking.findOne({
    kind: 'flight', status: { $in: ['processing', 'confirmed'] },
    $or: [{ 'providerBooking.bookingId': id }, { 'flight.providerBookingId': id }],
  });
  if (b) await refreshBooking(b, { notification: true });
  return res.sendStatus(204);
}
