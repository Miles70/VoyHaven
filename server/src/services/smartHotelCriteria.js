// Facility identifiers from Nuitée hotel content (not semantic tags or review text).
const poolIds = [301, 104, 120, 192, 193, 194, 195, 197];
const beachfrontId = 146;
const boards = [
  ['AI', /\b(?:all[ -]inclusive|her\s*[sş]ey\s+d[aâ]hil)\b/iu],
  ['HB', /\b(?:half[ -]board|yar[ıi]m pansiyon)\b/iu],
  ['FB', /\b(?:full[ -]board|tam pansiyon)\b/iu],
  ['BI', /\b(?:breakfast included|with breakfast|bed and breakfast|kahvalt[ıi]\s+d[aâ]hil|oda kahvalt[ıi])/iu],
  ['RO', /\b(?:room[ -]only|sadece oda)\b/iu],
];

// Accept both 1,000.50 and 1.000,50 without treating a tail as a new amount.
const amountPattern = String.raw`\d+(?:[.,]\d+)*`;
const currencyPattern = String.raw`(?:usd|eur|try|gbp|dolar(?:in)?|dollars?|euro(?:nun|s)?|tl|[$€£₺])`;
const budgetPattern = new RegExp(String.raw`(?<![\p{L}\d.,])(${currencyPattern})\s*(${amountPattern})(?![\d.,])|(?<![\d.,])(${amountPattern})\s*(${currencyPattern})(?![\p{L}])`, 'u');

function parseAmount(raw) {
  if (/^\d+$/u.test(raw)) return Number(raw);
  if (/^\d+[.,]\d{1,2}$/u.test(raw)) return Number(raw.replace(',', '.'));
  if (/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/u.test(raw)) return Number(raw.replaceAll(',', ''));
  if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/u.test(raw)) return Number(raw.replaceAll('.', '').replace(',', '.'));
  return NaN;
}

const fold = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i');

export function smartHotelCriteria(query) {
  const text = fold(query);
  const star = text.match(/(?:\b([1-5](?:[.,]5)?|five|bes)[\s-]*(?:stars?\b|yildiz(?:li)?)|([1-5])\s*★)/u);
  const starValue = star?.[1] || star?.[2];
  const stars = starValue ? Number(['five', 'bes'].includes(starValue) ? 5 : starValue.replace(',', '.')) : null;
  const minimumStars = Boolean(star && (
    /(?:\bat least|\bminimum|\bmin|\ben az|\basgari)\s*$/u.test(text.slice(0, star.index)) ||
    /^\s*(?:or more|and above|and up|ve uzeri|ve ustu|veya daha fazla|\+)/u.test(text.slice(star.index + star[0].length))
  ));
  const board = boards.find(([, pattern]) => pattern.test(text));
  const boardMatch = board && text.match(board[1]);
  // The displayed offer is a stay total. Only an explicit nightly budget is multiplied by nights.
  const money = text.match(budgetPattern);
  const pool = /\b(?:pool\b|pools\b|havuz(?:lu|u)?\b)/u.test(text);
  const beachfront = /\b(?:beach[ -]?front|on the beach|denize sifir|sahile sifir)\b/u.test(text);
  const hard = Boolean(stars || board || money || pool || beachfront);
  const unit = money?.[1] || money?.[4];
  const amount = money ? parseAmount(money[2] || money[3]) : null;
  if (money && (!Number.isFinite(amount) || amount <= 0)) {
    throw Object.assign(new Error('Invalid hotel budget amount.'), { statusCode: 400 });
  }
  const currencies = { '$': 'USD', dolar: 'USD', dolarin: 'USD', dollar: 'USD', dollars: 'USD', '€': 'EUR', euro: 'EUR', euronun: 'EUR', euros: 'EUR', '₺': 'TRY', tl: 'TRY', '£': 'GBP' };
  // For a plain destination plus exact criteria, the structured city search covers the city's inventory.
  // Any residual style, brand or other preference stays with semantic search.
  let destination = text;
  for (const match of [star, boardMatch, money]) {
    if (match) destination = destination.replace(match[0], ' ');
  }
  destination = destination
    .replace(/['’](?:da|de|ta|te)\b/g, ' ')
    .replace(/\b(?:on the beach|denize sifir|sahile sifir|per night|a night|gece basi|up to|less than|en fazla|at least|en az|or more|and above|and up|ve uzeri|ve ustu|veya daha fazla)\b/g, ' ')
    .replace(/\b(?:hotels?|otelleri?|otel|in|with|a|and|ve|beach[ -]?front|pools?|havuzlu|havuz|under|below|maximum|max|minimum|min|asgari|gecelik|nightly|toplam|total|altinda|altina|alti)\b/g, ' ')
    .replace(/[,;]+/g, ' ').trim().replace(/\s+/g, ' ');
  return {
    destination: hard && /^[\p{L}][\p{L} -]{1,55}$/u.test(destination) ? destination : '',
    plain: hard && !destination,
    stars, minimumStars, boardType: board?.[0], pool, beachfront,
    budget: money ? { amount, currency: currencies[unit] || unit.toUpperCase(),
      nightly: /\b(?:gecelik|gece basi|per night|a night|nightly)|\/night/u.test(text),
      exclusive: /\b(?:under|below|less than|altinda|altina|alti)\b/u.test(text) } : null,
    // Meal availability belongs to individual rates. Let semantic search retrieve the hotel/location.
    prompt: board ? (query.slice(0, boardMatch.index) + ' ' + query.slice(boardMatch.index + boardMatch[0].length)).replace(/\s+/g, ' ').trim() || 'hotels' : query,
  };
}

export function smartProviderFilters({ stars, minimumStars, boardType, pool, beachfront }) {
  return {
    ...(stars && { starRating: minimumStars ? Array.from({ length: Math.round((5 - stars) * 2) + 1 }, (_, i) => stars + i / 2) : [stars] }),
    ...(boardType && { boardType }),
    // Pool IDs are alternatives. For both criteria use beachfront upstream, then check both locally.
    ...(beachfront ? { facilities: [beachfrontId] } : pool ? { facilities: poolIds } : {}),
  };
}

export async function verifySmartRates(result, criteria, stay, readCatalog) {
  const { stars, minimumStars, boardType, pool, beachfront, budget } = criteria;
  const hotels = new Map((result.hotels || []).map(h => [h.id, h]));
  const nights = (Date.parse(stay.checkout) - Date.parse(stay.checkin)) / 86400000;
  const candidates = (result.data || []).flatMap(row => {
    const hotel = hotels.get(row.hotelId);
    const starClass = Number(hotel?.stars);
    if (!hotel || (stars && (!Number.isFinite(starClass) || starClass < 1 || starClass > 5 ||
      (minimumStars ? starClass < stars : starClass !== stars)))) return [];
    if (stay.cityName && fold(hotel.city_name || '') !== fold(stay.cityName)) return [];
    if (stay.countryCode && hotel.country_code?.toUpperCase() !== stay.countryCode) return [];
    const roomTypes = (row.roomTypes || []).filter(room => {
      if (boardType && !(room.rates?.length && room.rates.every(rate => rate.boardType === boardType))) return false;
      if (!budget) return true;
      const price = Number(room.offerRetailRate?.amount);
      const limit = budget.amount * (budget.nightly ? nights : 1);
      return room.offerRetailRate?.currency === budget.currency && price > 0 && (budget.exclusive ? price < limit : price <= limit);
    });
    return roomTypes.length ? [{ ...row, roomTypes }] : [];
  });
  let matches = candidates;
  if ((pool || beachfront) && candidates.length) {
    // One batched metadata lookup. The compact rates hotel object normally omits facility IDs.
    const catalog = await readCatalog({ hotelIds: candidates.map(row => row.hotelId).join(','), limit: candidates.length });
    const facilities = new Map((catalog.data || []).map(h => [h.id, (h.facilityIds || []).map(Number)]));
    matches = candidates.filter(({ hotelId }) => {
      const ids = facilities.get(hotelId) || [];
      return (!pool || poolIds.some(id => ids.includes(id))) && (!beachfront || ids.includes(beachfrontId));
    });
  }
  return { ...result, data: matches, hotels: matches.map(row => hotels.get(row.hotelId)) };
}


export async function smartSearchScope(scope, criteria, resolveDestination) {
  // A selected location and hard-only query do not need semantic narrowing.
  if (criteria.plain && (scope.countryCode || scope.latitude !== undefined)) {
    const structured = { ...scope }; delete structured.aiSearch;
    return structured;
  }
  if (!criteria.destination || Object.keys(scope).length !== 1) return scope;
  let place;
  try {
    place = await resolveDestination(criteria.destination);
  } catch {
    return scope;
  }
  // A fuzzy Places match must never discard words in the original prompt.
  if (place.cityName && fold(place.cityName) === criteria.destination && place.countryCode) {
    return { countryCode: place.countryCode, cityName: place.cityName };
  }
  // Country-only results are exact matches from the resolver's country index.
  if (place.countryCode && !place.cityName && !place.placeId && place.latitude === undefined) {
    return { countryCode: place.countryCode };
  }
  if (place.latitude !== undefined && place.longitude !== undefined && place.radius) {
    return { latitude: place.latitude, longitude: place.longitude, radius: place.radius };
  }
  return scope;
}
