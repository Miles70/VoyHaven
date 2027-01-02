// One spare candidate above the three-profile destination publication threshold.
const priority = ['dubai','phuket','maldives','barcelona','paris','rome','london','new-york','istanbul','rio-de-janeiro','da-nang','siem-reap','bangkok'];

export function dailySelection(tasks, counts, previous = []) {
  const recent = new Set(previous.map(r => r.area));
  const groups = new Map();
  for (const item of tasks) {
    if (item.state !== 'Sırada' || (item.slug === 'antalya' && !item.coastalResort)) continue;
    if (!groups.has(item.slug)) groups.set(item.slug, []);
    groups.get(item.slug).push(item);
  }
  const rank = slug => priority.includes(slug) ? priority.indexOf(slug) : priority.length;
  const ready = slug => counts.get(slug) || 0;
  const pools = [...groups.keys()]
    .filter(slug => ready(slug) + groups.get(slug).length >= 3)
    .sort((a,b) => Number(recent.has(a)) - Number(recent.has(b)) ||
      ready(a) - ready(b) || rank(a) - rank(b))
    .slice(0,5).map(slug => groups.get(slug));
  const result = [];
  for (let i = 0; i < 4; i++) {
    for (const pool of pools) if (pool[i]) result.push(pool[i]);
  }
  return result;
}


// Finite opening phase: Antalya has two verified additions to its 33 existing profiles.
// Only newly marked receipts count toward the phase. Once the worldwide mode has
// produced a receipt it stays active, even if the catalog later changes.
const initialGoals = { bangkok: 12, istanbul: 12, phuket: 15, antalya: 35 };
const attemptCap = 24;

export function inventorySelection(tasks, counts, history = []) {
  const attempted = new Map();
  for (const receipt of history) {
    if (receipt.selectionMode !== 'priority') continue;
    for (const result of receipt.results) {
      if (!Object.hasOwn(initialGoals, result.area)) continue;
      if (!attempted.has(result.area)) attempted.set(result.area, new Set());
      attempted.get(result.area).add(result.id);
    }
  }
  const closed = history.some(receipt => receipt.selectionMode === 'worldwide');
  const phaseTasks = [];
  const phaseProgress = Object.entries(initialGoals).map(([slug, target]) => {
    const ready = counts.get(slug) || 0;
    const used = attempted.get(slug)?.size || 0;
    const slots = Math.max(0, Math.min(target - ready, attemptCap - used));
    const available = tasks.filter(item => item.slug === slug && item.state === 'Sırada'
      && !attempted.get(slug)?.has(item.id));
    const queue = available.slice(0, slots);
    const eligible = ready < target && used < attemptCap && queue.length > 0 && ready + queue.length >= 3;
    if (!closed && eligible) phaseTasks.push(...queue);
    const status = ready >= target ? 'Hedef tamamlandı' : used >= attemptCap ? 'Deneme sınırı' :
      closed ? 'Dünya aşamasına geçildi' : !eligible ? 'Uygun aday yok' : 'Devam';
    return {slug, target, ready, used, attemptCap, status};
  });
  const previous = history.at(-1)?.results || [];
  const priorityCandidates = closed ? [] : dailySelection(phaseTasks, counts, previous).slice(0, 12);
  return priorityCandidates.length
    ? {selectionMode: 'priority', candidates: priorityCandidates, phaseProgress}
    : {selectionMode: 'worldwide', candidates: dailySelection(tasks, counts, previous), phaseProgress};
}

// Only the individually reviewed Phuket records may use their coastal locality.
// Recheck the detail coordinates against the catalog pin before creating a profile.
export function verifiedResortLocation(candidate, hotel) {
  const source = candidate.coastalResort;
  if (candidate.slug === 'antalya') {
    return source && hotel.id === source.id && hotel.country?.toUpperCase() === 'TR'
      && ['Belek', 'Side'].includes(source.city) && hotel.city === source.city
      && source.latitude >= 36.77 && source.latitude <= 36.88
      && source.longitude >= 30.99 && source.longitude <= 31.40
      && Number.isFinite(hotel.latitude) && Number.isFinite(hotel.longitude)
      && Math.abs(hotel.latitude - source.latitude) < 0.005
      && Math.abs(hotel.longitude - source.longitude) < 0.005;
  }
  return candidate.slug === 'phuket' && source && hotel.id === source.id
    && hotel.country?.toUpperCase() === 'TH' && hotel.city === source.city
    && ['Kata Beach', 'Nai Harn Beach', 'Bang Tao Beach'].includes(source.city)
    && Number.isFinite(hotel.latitude) && Number.isFinite(hotel.longitude)
    && source.latitude >= 7.75 && source.latitude <= 8.03
    && source.longitude >= 98.27 && source.longitude <= 98.33
    && Math.abs(hotel.latitude - source.latitude) < 0.005
    && Math.abs(hotel.longitude - source.longitude) < 0.005;
}
