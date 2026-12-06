export const cleanHotelText = (value, limit = 5000) => typeof value === "string" ? value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, limit) : "";

export function hotelReviewRows(payload) {
  const rows = Array.isArray(payload?.data) ? payload.data : payload?.data?.reviews || payload?.reviews;
  return Array.isArray(rows) ? rows : [];
}

export function normalizeHotelReviews(payload) {
  const rows = hotelReviewRows(payload);
  return rows.filter((row) => typeof row?.source === "string" && /^nuit[eé]e$/i.test(row.source.trim())).map((row) => {
    const score = row.averageScore == null ? null : Number(row.averageScore);
    const rawDate = /^\d{4}-\d{2}-\d{2}/.test(String(row.date || "")) ? String(row.date).slice(0, 10) : "";
    const parsedDate = rawDate ? new Date(`${rawDate}T00:00:00Z`) : null;
    const date = parsedDate && Number.isFinite(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === rawDate ? rawDate : "";
    return { source: "Nuitée", name: cleanHotelText(row.name, 100), headline: cleanHotelText(row.headline, 500), pros: cleanHotelText(row.pros), cons: cleanHotelText(row.cons), date, score: Number.isFinite(score) && score >= 0 && score <= 10 ? score : null, language: cleanHotelText(row.language, 5) };
  }).filter((row) => row.headline || row.pros || row.cons);
}

export function mappedHotelRoom(rate, rooms) {
  const id = rate?.mappedRoomId;
  if (id === undefined || id === null || String(id).trim() === "" || !Array.isArray(rooms)) return null;
  return rooms.find((room) => room?.id !== undefined && String(room.id) === String(id)) || null;
}

export function groupHotelOffers(offers, rooms) {
  const groups = new Map();
  for (const offer of offers) {
    const rate = offer.rates?.length === 1 ? offer.rates[0] : null;
    const room = mappedHotelRoom(rate, rooms);
    const name = rate?.name?.trim();
    const key = room && name ? JSON.stringify(["room", String(room.id), name]) : JSON.stringify(["offer", offer.offerId]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(offer);
  }
  return [...groups.values()];
}
