export const FIRST_PAGE = 30;
export const MORE = 12;
const cities = [
  ['Bangkok', 'TH'], ['Istanbul', 'TR'], ['Lisbon', 'PT'], ['Kuala Lumpur', 'MY'],
  ['Prague', 'CZ'], ['Phuket', 'TH'], ['Budapest', 'HU'], ['Antalya', 'TR'],
  ['Da Nang', 'VN'], ['Rome', 'IT'], ['Athens', 'GR'], ['Hurghada', 'EG'],
];
const key = s => String(s || '').trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const region = typeof Intl.DisplayNames === 'function' && new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' });
export function countryCode(...values) {
  for (const raw of values) {
    const code = String(raw || '').trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(code) && code !== 'ZZ' && (!region || region.of(code))) return code;
  }
  return '';
}

// Keep only a successful catalog city in the current tab, never coordinates.
export function recentCity(city) {
  try {
    if (city) sessionStorage.setItem('voyhaven_recent_city', key(city));
    return sessionStorage.getItem('voyhaven_recent_city') || '';
  } catch { return ''; }
}

export function dailyCities(day, preference) {
  const start = (day * 5) % cities.length;
  return [...cities.slice(start), ...cities.slice(0, start)]
    .sort(([a], [b]) => Number(key(b) === preference) - Number(key(a) === preference));
}

function shuffleKey(seed, id) {
  let n = 2166136261;
  for (const c of id + ':' + seed) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function freeCancellation(offer, now) {
  const rooms = offer.conditions?.rooms;
  return rooms?.length && rooms.every(room =>
    room.refundability === 'refundable' && room.cancellationPolicies?.length &&
    room.cancellationPolicies.every(p => Date.parse(p.from) > now));
}

export function rankShowcase(hotels, now, preference, popular = {}) {
  const day = Math.floor(now / 86400000);
  const week = Math.floor((day + 3) / 7);
  const groups = new Map();
  const rows = hotels.map(h => {
    const price = Number(h.offer.suggestedSellingPrice.amount);
    const city = key(h.showcaseCity);
    const country = h.showcaseCountryCode;
    const group = [country, city, h.stars, h.offer.suggestedSellingPrice.currency].join('|');
    if (!groups.has(group)) groups.set(group, []);
    const peers = groups.get(group);
    peers.push(price);
    const rating = Number(h.rating);
    const quality = (rating > 0 && rating <= 10 ? rating * 2.5 : 0)
      + (h.main_photo ? 12 : 0) + (h.videoUrl ? 8 : 0);
    const demand = Number(popular?.[city]) || 0;
    return { h, price, peers, country, city, quality, demand,
      weekly: shuffleKey(week, h.hotelId), daily: shuffleKey(day, h.hotelId),
      affinity: city && city === preference ? 6 : 0 };
  });
  for (const prices of groups.values()) prices.sort((a,b) => a-b);
  for (const r of rows) {
    const { peers, price } = r;
    const advantage = peers.length < 2 ? 0 :
      30 * peers.filter(p => p > price).length / (peers.length - 1);
    r.score = advantage + r.quality + 15 * r.demand + (freeCancellation(r.h.offer, now) ? 10 : 0);
    r.value = r.score + r.affinity + 9 * r.daily;
  }
  const byValue = (a,b) => b.value - a.value || a.price - b.price;
  const sorted = [...rows].sort(byValue);
  const luxury = rows.filter(r => r.h.stars === 5 && r.h.main_photo)
    .sort((a,b) => Number(b.h.indexed) - Number(a.h.indexed) || (b.quality + b.weekly * 15) - (a.quality + a.weekly * 15));
  const budget = rows.filter(r => r.h.offer.suggestedSellingPrice.currency === 'USD')
    .sort((a,b) => a.price - b.price || byValue(a,b))
    .slice(0, Math.max(9, Math.ceil(rows.length / 3)));
  const popularRows = rows.filter(r => r.demand > 0).sort((a,b) => b.demand - a.demand || byValue(a,b));
  const discoveries = [...rows].sort((a,b) => b.daily - a.daily);
  const output = [], used = new Set(), counts = new Map();
  function take(list) {
    let pick;
    for (const r of list) {
      if (used.has(r.h.hotelId)) continue;
      if (!pick) pick = r;
      if ((counts.get(r.country) || 0) < 3 && output.at(-1)?.showcaseCountryCode !== r.country) {
        pick = r;
        break;
      }
    }
    if (!pick) return false;
    output.push(pick.h);
    used.add(pick.h.hotelId);
    counts.set(pick.country, (counts.get(pick.country) || 0) + 1);
    return true;
  }
  // Reserve weekly picks before filling positions where the daily lists overlap.
  const anchors = [], countries = new Set();
  for (const row of luxury) {
    if (countries.has(row.country)) continue;
    countries.add(row.country);
    anchors.push(row);
    if (anchors.length === 3) break;
  }
  const daily = list => list.filter(r => !anchors.includes(r));
  const value = daily(sorted), cheap = daily(budget), trending = daily(popularRows), explore = daily(discoveries);
  for (let i = 0; i < 3; i++) {
    const slots = [
      anchors[i] ? [anchors[i]] : [], cheap, value, trending, value,
      cheap, explore, value, cheap, i === 2 ? explore : trending,
    ];
    for (const list of slots) take(list) || take(value);
  }
  for (const row of sorted) if (!used.has(row.h.hotelId)) output.push(row.h);
  return output;
}
