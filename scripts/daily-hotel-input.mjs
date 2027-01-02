import { existsSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import { writeFile,appendFile } from 'node:fs/promises';
import { publicHotelFacts } from '../seo/hotel-refresh.js';
import { candidates } from './hotel-progress.mjs';

const api = 'https://rotavoy-production.up.railway.app/api/hotels';
async function get(path) {
  const r = await fetch(api + path, {signal: AbortSignal.timeout(25000),redirect:'error'});
  if (!r.ok) throw new Error('HTTP '+r.status);
  return r.json();
}
const date = new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
const queue = existsSync('seo/inventory/daily/'+date+'.json') ? [] : candidates.slice(0,20);
if (!queue.length) {
  console.log('No pending hotels or daily batch already recorded.');
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY,'Bugünün partisi tamamlandı veya sıra boş.\n');
}
async function photoOK(url) {
  const u = new URL(url);
  if (u.protocol !== 'https:' || u.host !== 'static.cupid.travel' || !u.pathname.startsWith('/hotels/') || u.username || u.password) return false;
  const r = await fetch(u,{redirect:'error',headers:{Range:'bytes=0-511'},signal:AbortSignal.timeout(12000)});
  try {
    return r.ok && /^image\/(jpeg|webp|png|avif)/i.test(r.headers.get('content-type') || '');
  } finally { await r.body?.cancel(); }
}
if (queue.length) {
  const status = await get('/status');
  if (status.environment !== 'production' || !status.configured) throw Error('Production catalog unavailable');
}
const rows = [];
for (const {id,slug,coastalResort} of queue) {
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
  if (slug === 'antalya' && coastalResort && h.location) {
    item.latitude ??= h.location.latitude;
    item.longitude ??= h.location.longitude;
  }
  item.photoVerified = await photoOK(item.image).catch(()=>false);
  rows.push(item);
}
await writeFile('daily-input.json',JSON.stringify(rows));
