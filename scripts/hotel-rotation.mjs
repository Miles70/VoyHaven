// One spare candidate above the three-profile destination publication threshold.
const priority = ['dubai','phuket','maldives','barcelona','paris','rome','london','new-york','istanbul'];

export function dailySelection(tasks, counts, previous = []) {
  const recent = new Set(previous.map(r => r.area));
  const groups = new Map();
  for (const item of tasks) {
    if (item.state !== 'Sırada' || item.slug === 'antalya') continue;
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
