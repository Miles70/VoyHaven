import { setTimeout as wait } from 'node:timers/promises';
import { writeFile } from 'node:fs/promises';
import { publicHotelFacts } from '../seo/hotel-refresh.js';
import { candidates } from './hotel-progress.mjs';

const api = 'https://rotavoy-production.up.railway.app/api/hotels';
async function get(path) {
  const r = await fetch(api + path, {signal: AbortSignal.timeout(25000),redirect:'error'});
  if (!r.ok) throw new Error('HTTP '+r.status);
  return r.json();
}
const queue = candidates.slice(0,20);
if (queue.length) {
  const status = await get('/status');
  if (status.environment !== 'production' || !status.configured) throw Error('Production catalog unavailable');
}
const rows = [];
for (const {id} of queue) {
  await wait(2200);
  let data;
  try { data = await get('/'+id); }
  catch (err) {
    if (err.message !== 'HTTP 404') throw err;
    rows.push({id, missing:true});
    continue;
  }
  const h = data.data?.hotel || data.data || data.hotel;
  if (!h || h.id !== id) throw Error('Unexpected ID for '+id);
  const description = String(h.description || h.hotelDescription || '').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  const item = {id,...publicHotelFacts(h), primary:h.primaryHotelId||null,deleted:h.deletedAt||null,
    description, fetchedAt:new Date().toISOString()};
  rows.push(item);
}
await writeFile('daily-input.json',JSON.stringify(rows));
