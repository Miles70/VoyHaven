export function providerBookingData(payload, kind = 'hotel') {
  const data = Array.isArray(payload?.data) ? payload.data[0] : payload?.data;
  const booking = kind === 'flight' && data?.booking
    ? {
      ...data.booking,
      paymentStatus: data.booking.paymentStatus ?? data.paymentStatus,
      ticketData: data.booking.ticketData ?? data.ticketData,
    }
    : data;
  if (payload?.error || !booking?.bookingId) throw Object.assign(new Error('Sağlayıcı rezervasyon sonucunu doğrulayamadı. Durum kontrolü gerekiyor.'), { statusCode: 502, bookingUnknown: true });
  return booking;
}
export function confirmedProviderBooking(payload, kind = 'hotel') {
  const data = providerBookingData(payload, kind);
  return String(data.status).toUpperCase() === 'CONFIRMED';
}
export function publicReservation(payload, kind = 'hotel') {
  const data = providerBookingData(payload, kind);
  return { bookingId: data.bookingId, status: data.status, hotelConfirmationCode: data.hotelConfirmationCode || '', bookingRef: data.bookingRef || '', airlineLocators: (data.airlineLocators || data.order?.reference?.airlineBookings || []).map(a => ({ airlineCode: a.airlineCode, airlineName: a.airlineName, airlinePnr: a.airlinePnr || a.pnr })), ticketData: data.ticketData ? { confirmationId: data.ticketData.confirmationId, ticketedAt: data.ticketData.ticketedAt } : null };
}

export function reservationSummary(value, kind = 'hotel') {
  if (!value) return {};
  try { return publicReservation(value.data ? value : { data: value }, kind); } catch { return {}; }
}

export function flightState(reservation) {
  const status = String(reservation?.status || '').trim().toUpperCase();
  if (['CANCELLED', 'CANCELED', 'CANCELLED_WITH_CHARGES', 'FAILED'].includes(status)) return 'failed';
  const ticket = reservation?.ticketData;
  return status === 'CONFIRMED' && String(ticket?.confirmationId ?? '').trim()
    && ticket?.ticketedAt && Number.isFinite(Date.parse(ticket.ticketedAt)) ? 'confirmed' : 'processing';
}

// Recheck legacy records before exposing a confirmed flight to any client.
export function visibleBookingStatus(b) {
  if (b.kind !== 'flight' || !['processing', 'confirmed'].includes(b.status)) return b.status;
  const state = flightState(reservationSummary(b.providerBooking, 'flight'));
  return state === 'confirmed' ? b.status : state;
}
