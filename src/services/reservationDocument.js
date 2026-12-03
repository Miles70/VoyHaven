import { jsPDF } from 'jspdf';
import { baggageRows, baggageText } from './flightBaggage.js';
import { flowText } from '../i18n/flowTranslations';

const width = 595;
const height = 842;
const margin = 44;
const usable = width - 2 * margin;
const ink = '#142746';
const muted = '#435773';

const fields = {
  hotel: ['Otel rezervasyon belgesi', 'Hotel reservation document'],
  flight: ['Uçuş rezervasyon belgesi', 'Flight reservation document'],
  provisional: ['Bu rezervasyon kesinleşmemiştir. Bilet veya voucher yerine geçmez.', 'This reservation is not confirmed. This document is not a ticket or voucher.'],
  record: ['Rezervasyon bilgileri', 'Reservation details'],
  stay: ['Konaklama', 'Stay'],
  itinerary: ['Uçuş planı', 'Flight itinerary'],
  outbound: ['Gidiş', 'Outbound'],
  inbound: ['Dönüş', 'Return'],
  airline: ['Havayolu', 'Airline'],
  departure: ['Kalkış', 'Departure'],
  arrival: ['Varış', 'Arrival'],
  connection: ['Aktarma', 'Connection'],
  stops: ['Ara durak', 'Intermediate stops'],
  baggage: ['Dahil bagaj', 'Included baggage'],
  unspecified: ['Bilgi belirtilmemiş', 'Not specified'],
  notIncluded: ['Dahil değil', 'Not included'],
  pieces: ['adet', 'pc'],
  cabin: ['Kabin bagajı', 'Cabin baggage'],
  checked: ['Kayıtlı bagaj', 'Checked baggage'],
  personal: ['Kişisel eşya', 'Personal item'],
  travelers: ['Yolcular / Misafirler', 'Passengers / Guests'],
  holder: ['Rezervasyon sahibi', 'Booking holder'],
  cancelled: ['İptal edildi', 'Cancelled'],
};

const name = person => [person?.firstName, person?.lastName].filter(Boolean).join(' ');
const dateTime = value => typeof value === 'string' ? value.replace('T', ' ') : '';
const status = (value, statuses, ui, t) => ['cancelled', 'canceled'].includes(value) ? t('cancelled') : ui(statuses[value]) || value;

function hotelDetails(layout, booking, ui, t) {
  const stay = booking.stay || {};
  layout.section(t('stay'));
  layout.row(ui('Otel rezervasyonu'), stay.hotelName);
  layout.row(ui('Giriş'), stay.checkin);
  layout.row(ui('Çıkış'), stay.checkout);
  layout.row(ui('Otel onay kodu:'), booking.reservation?.hotelConfirmationCode);
}

function flightDetails(layout, booking, t, language) {
  layout.section(t('itinerary'));
  const locators = booking.reservation?.airlineLocators || [];
  layout.row('PNR', locators.filter(a => a.airlinePnr || a.pnr).map(a => [a.airlineName || a.airlineCode, a.airlinePnr || a.pnr].filter(Boolean).join(' · ')).join('\n') || t('unspecified'));
  layout.row('Ref.', booking.reservation?.bookingRef);
  let previous;
  for (const segment of booking.flight?.segments || []) {
    if (!previous || segment.direction !== previous.direction) {
      layout.heading(t(segment.direction === 'INBOUND' ? 'inbound' : 'outbound'));
    } else if (previous?.destinationCode && previous.destinationCode === segment.originCode) {
      layout.row(t('connection'), segment.originName || segment.originCode);
    }
    const route = [segment.originCode, segment.destinationCode].filter(Boolean).join(' → ');
    if (route) layout.heading(route);
    const carrier = segment.carrier || {};
    layout.row(t('airline'), [carrier.marketingName || carrier.operatingName || carrier.marketingCode || carrier.operatingCode, segment.flight?.marketingNumber].filter(Boolean).join(' · '));
    layout.row(t('departure'), [segment.originName, dateTime(segment.departureTime)].filter(Boolean).join(' · '));
    layout.row(t('arrival'), [segment.destinationName, dateTime(segment.arrivalTime)].filter(Boolean).join(' · '));
    if (Number(segment.stopCount) > 0) layout.row(t('stops'), new Intl.NumberFormat(language).format(segment.stopCount));
    previous = segment;
  }

  layout.section(t('baggage'));
  const allowances = baggageRows(booking.flight?.baggage?.included);
  const labels = Object.fromEntries(['cabin', 'checked', 'personal', 'pieces', 'notIncluded', 'unspecified'].map(key => [key, t(key)]));
  if (!allowances.length) layout.row(t('baggage'), t('unspecified'));
  for (const bag of allowances) layout.text(baggageText(bag, labels, language));
}

function wrap(ctx, content, limit, language) {
  const lines = [];
  const graphemes = new Intl.Segmenter(language, { granularity: 'grapheme' });
  for (const paragraph of String(content).split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= limit) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      line = '';
      for (const { segment } of graphemes.segment(word)) {
        if (line && ctx.measureText(line + segment).width > limit) {
          lines.push(line);
          line = '';
        }
        line += segment;
      }
    }
    lines.push(line);
  }
  return lines;
}

function createLayout(pdf, logo, title, language) {
  const canvas = document.createElement('canvas');
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  ctx.textBaseline = 'top';
  let y = 0;
  let page = 0;
  let linkY;
  const rtl = language === 'ar';

  function write(value, x, top, size, color, bold = false, direction = rtl ? 'rtl' : 'ltr') {
    ctx.font = `${bold ? 700 : 400} ${size}px Arial, sans-serif`;
    ctx.fillStyle = color;
    ctx.direction = direction;
    ctx.textAlign = direction === 'rtl' ? 'right' : 'left';
    ctx.fillText(value, x, top);
  }

  function startPage() {
    page += 1;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, width, height);
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, '#0084ae');
    gradient.addColorStop(1, '#763c9a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, 7);
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.roundRect(margin, 23, 164, 42, 7);
    ctx.fill();
    ctx.drawImage(logo, margin + 9, 28, 146, 146 * logo.naturalHeight / logo.naturalWidth);
    write(title, rtl ? width - margin : margin, 77, 24, ink, true);
    y = 121;
    linkY = null;
  }

  function finishPage() {
    ctx.fillStyle = '#e3e8f1';
    ctx.fillRect(margin, height - 48, usable, 1);
    write('VoyHaven', margin, height - 35, 10, muted, true, 'ltr');
    write(String(page), width - margin, height - 35, 10, muted, false, 'rtl');
    if (page > 1) pdf.addPage();
    pdf.addImage(canvas, 'PNG', 0, 0, width, height, undefined, 'FAST');
    if (linkY) pdf.link(margin, linkY, usable, 14, { url: 'mailto:support@voyhaven.com' });
  }

  function reserve(space) {
    if (y + space <= height - 64) return;
    finishPage();
    startPage();
  }

  function block(value, { size = 11, color = ink, bold = false, inset = 0, bottom = 3, min = 0 } = {}) {
    ctx.font = `${bold ? 700 : 400} ${size}px Arial, sans-serif`;
    const lines = wrap(ctx, value, usable - inset * 2, language);
    const lineHeight = size + 5;
    reserve(Math.max(min, lines.length * lineHeight + bottom));
    for (const line of lines) {
      reserve(lineHeight);
      write(line, rtl ? width - margin - inset : margin + inset, y, size, color, bold);
      y += lineHeight;
    }
    y += bottom;
  }

  startPage();
  return {
    section(label) {
      reserve(68);
      y += 11;
      ctx.fillStyle = '#edf2fa';
      ctx.fillRect(margin, y, usable, 29);
      y += 7;
      block(label, { size: 13, bold: true, inset: 10, bottom: 11 });
    },
    text(value) { block(value); },
    heading(value) { block(value, { size: 12, bold: true, color: '#4d3586', min: 37 }); },
    row(label, value) {
      if (value == null || value === '') return;
      block(`${label.replace(/:\s*$/, '')}: ${value}`);
    },
    warning(value) { block(value, { color: '#8d391b', bold: true, bottom: 10 }); },
    support(label) {
      reserve(57);
      y += 13;
      block(label, { bold: true });
      linkY = y;
      write('support@voyhaven.com', rtl ? width - margin : margin, y, 11, '#244e9e', false, rtl ? 'rtl' : 'ltr');
      y += 17;
    },
    finish: finishPage,
  };
}

export async function downloadReservationDocument(booking, language, statuses) {
  const t = key => fields[key][language === 'tr' ? 0 : 1];
  const ui = value => flowText(value, language);
  const title = t(booking.kind === 'flight' ? 'flight' : 'hotel');
  const logo = new Image();
  logo.src = '/brand/voyhaven-horizontal-v3.png';
  await logo.decode();
  const pdf = new jsPDF({ unit: 'pt', format: [width, height], compress: true });
  pdf.setProperties({ title, author: 'VoyHaven' });
  const layout = createLayout(pdf, logo, title, language);

  if (booking.status !== 'confirmed') layout.warning(t('provisional'));
  layout.section(t('record'));
  layout.row(ui('Referans:'), booking.clientReference);
  layout.row(ui('Rezervasyon numarası:'), booking.reservation?.bookingId);
  layout.row(ui('Durum:'), status(booking.status, statuses, ui, t) || t('unspecified'));
  layout.row(ui('Ödeme:'), status(booking.paymentStatus, statuses, ui, t));
  if (booking.total != null && Number.isFinite(Number(booking.total)) && /^[A-Z]{3}$/i.test(booking.currency)) {
    layout.row(ui('Tutar:'), new Intl.NumberFormat(language, { style: 'currency', currency: booking.currency }).format(booking.total));
  }
  if (booking.kind === 'flight') flightDetails(layout, booking, t, language);
  else hotelDetails(layout, booking, ui, t);

  layout.section(t('travelers'));
  layout.row(t('holder'), name(booking.holder));
  const guests = (booking.guests || []).map(name).filter(Boolean);
  if (guests.length) layout.row(t('travelers'), guests.join('\n'));
  if (!guests.length && !name(booking.holder)) layout.row(t('travelers'), t('unspecified'));
  layout.support(ui('Destek'));
  layout.finish();
  pdf.save(`VoyHaven-${String(booking.clientReference || 'reservation').replace(/[^\w-]/g, '') || 'reservation'}.pdf`);
}
