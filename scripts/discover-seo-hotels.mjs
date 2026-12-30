// Read a bounded, explicit batch. No booking, rate lookup or automatic publication.
import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
const read = async name => JSON.parse(await readFile('seo/inventory/' + name + '.json', 'utf8'));
const { batch, offsets } = await read('request');
const plan = await read('plan');
const jobs = Object.entries(offsets);
if (!/^VH-\d+$/.test(batch) || !jobs.length || jobs.length > 10) throw Error('Invalid batch');
const api = 'https://rotavoy-production.up.railway.app/api/hotels';
async function get(path) {
  const res = await fetch(api + path, {redirect:'error', signal:AbortSignal.timeout(25000)});
  if (!res.ok) throw Error('HTTP ' + res.status);
  return res.json();
}
const status = await get('/status');
if (!status.configured || status.environment !== 'production') throw Error('Production catalog required');
const result = {batch, fetchedAt:new Date().toISOString(), pages:[]};
const limit = 100;
for (const [slug, offset] of jobs) {
  const area = plan.find(p => p.slug === slug);
  if (!area || !Number.isInteger(offset) || offset < 0 || offset > 5000) throw Error('Invalid area or offset');
  const query = new URLSearchParams({countryCode:area.country, limit, offset});
  if (area.city) query.set('cityName', area.city);
  const page = {slug, offset, limit, rows:[]};
  await wait(1500);
  try {
    const {data} = await get('/?' + query);
    if (!Array.isArray(data) || data.length > limit) throw Error('Invalid response');
    page.received = data.length;
    if (data.length) page.fields = Object.keys(data[0]);
    for (const h of data) {
      if (!/^lp[a-z0-9]+$/.test(h.id) || !h.name?.trim()) continue;
      page.rows.push([h.id, h.name.trim(), h.city || '', Number(h.stars) || 0, Boolean(h.main_photo && h.address), h.countryCode || h.country_code || h.country || null]);
    }
    if (data.length && !page.rows.length) throw Error('No usable IDs');
  } catch (error) {
    page.error = error.message;
    process.exitCode = 1;
  }
  result.pages.push(page);
  console.log('VH_PAGE ' + JSON.stringify({...page, rows:undefined, batch, fetchedAt:result.fetchedAt}));
  for (const row of page.rows) console.log('VH_ROW ' + JSON.stringify(row));
  await writeFile('inventory-result.json', JSON.stringify(result, null, 2));
  if (page.error === 'HTTP 429') break;
}
