import { verifiedResortLocation, inventorySelection } from './hotel-rotation.mjs';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { supportedLanguages as languages } from '../shared/languages.js';
import { eligibleHotel } from '../seo/model.js';
import { destinations } from '../seo/destinations.js';

const dir = 'seo/inventory/';
const json = async path => JSON.parse(await readFile(path, 'utf8'));
const list = async path => (await readdir(path)).filter(x => x.endsWith('.json')).sort();
const plan = await json(dir + 'plan.json');
const decisions = await json(dir + 'decisions.json');
export const catalog = new Map();
const areas = new Map(plan.map(area => [area.slug, {...area, cursor:0, scanned:0, items:[]}]));
assert.equal(areas.size, plan.length);
const rows = new Map();
for (const file of await list('seo/hotels')) {
  const h = await json('seo/hotels/' + file);
  assert.equal(file, h.id + '.json');
  assert(!catalog.has(h.id));
  catalog.set(h.id, h);
  rows.set(h.id, {id:h.id, name:h.name, slug:h.destination, batch:h.source?.reviewBatch || 'Katalog', stars:h.stars});
}
function addCandidate(item) {
  const previous = rows.get(item.id);
  if (previous) {
    if (previous.slug !== item.slug) previous.conflict = true;
    return;
  }
  rows.set(item.id, item);
}
const batches = [];
for (const file of await list(dir + 'batches')) {
  const batch = await json(dir + 'batches/' + file);
  assert.equal(file, batch.batch + '.json');
  batches.push(batch.batch);
  for (const page of batch.pages) {
    const area = areas.get(page.slug);
    assert(area && !page.error && page.offset === area.cursor, 'Check offset or error for ' + page.slug);
    assert.equal(page.received, page.rows.length, 'Unaccounted records in ' + page.slug);
    area.scanned += page.received;
    area.cursor = page.received < page.limit ? null : page.offset + page.limit;
    for (const [id,name,city,stars,complete,country] of page.rows) {
      assert(/^lp[a-z0-9]+$/.test(id) && name);
      addCandidate({id,name,city,stars,complete,country,slug:area.slug,batch:batch.batch});
    }
  }
  // Exact-name lookups are independent of paginated city catalogs.
  for (const [slug, resorts] of [['phuket', batch.phuketCoastalResorts], ['antalya', batch.antalyaCoastalResorts]]) {
    for (const resort of resorts || []) {
      const {id,name,city,stars,country} = resort;
      assert(/^lp[a-z0-9]+$/.test(id) && name && resort.beach && resort.officialSource?.startsWith('https://'));
      const complete = Boolean(resort.address?.trim() && resort.main_photo?.startsWith('https://static.cupid.travel/hotels/')
        && !resort.deletedAt && (!resort.primaryHotelId || resort.primaryHotelId === id));
      addCandidate({id,name,city,stars,country,complete,slug,batch:batch.batch,coastalResort:resort});
    }
  }
}
for (const [id,d] of Object.entries(decisions)) {
  assert(rows.has(id) && ['inceleme','bekle','ele'].includes(d.state) && d.reason?.trim(), 'Invalid decision ' + id);
}

const md = value => String(value).replace(/[|\r\n<>[\]]/g,' ').trim();
const tasks = [];
const summaries = [];
let target = 0, total = 0, remaining = 0;
const group = new Map();
for (const item of rows.values()) {
  const area = areas.get(item.slug);
  assert(area, 'Missing plan for ' + item.slug);
  const h = catalog.get(item.id);
  const decision = decisions[item.id];
  const key = item.slug + ':' + item.name.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const duplicate = group.has(key);
  group.set(key, item.id);
  if (h) {
    item.langs = languages.filter(l => h.descriptions?.[l]?.trim().length >= 60).length;
    item.state = eligibleHotel(h) ? 'Katalog' : h.deletedAt ? 'Kaldırıldı' : 'Yeniden incele';
    item.reason = h.reviewedAt || '—';
  } else {
    const coastalLocation = item.coastalResort && verifiedResortLocation(item, item.coastalResort);
    const invalid = !item.complete || item.country?.toUpperCase() !== area.country ||
      (item.coastalResort ? !coastalLocation : area.city && item.city.toLowerCase() !== area.city.toLowerCase());
    const promo = /percent off|\d+\s*%\s*off|for stays (from|of)|valid for stays/i.test(item.name);
    const hold = promo ? 'Otel adında kampanya metni' : item.conflict ? 'Bölge çakışması' : invalid ? 'Konum, görsel veya adres kontrolü' :
      duplicate ? 'Benzer ad kontrolü' : '';
    item.state = decision?.state === 'ele' ? 'Elendi' : hold || decision?.state === 'bekle' ? 'Bekliyor' :
      decision?.state === 'inceleme' ? 'İncelemede' : 'Aday';
    item.reason = hold || decision?.reason || '—';
  }
  area.items.push(item);
}
for (const area of areas.values()) {
  const {items,slug} = area;
  const ready = items.filter(r => r.state === 'Katalog').length;
  const active = items.filter(r => ['İncelemede','Yeniden incele'].includes(r.state));
  const slots = Math.max(0,area.target-ready);
  const picks = items.filter(r => r.state === 'Aday').sort((a,b) => Number(Boolean(b.coastalResort)) - Number(Boolean(a.coastalResort)) || b.stars-a.stars)
    .slice(0,Math.max(0,slots-active.length));
  for (const r of picks) r.state = slug === 'antalya' && !r.coastalResort ? 'Duraklatıldı' : 'Sırada';
  tasks.push(...active,...picks);
  const listed = destinations.some(d => d.slug === slug && languages.every(l => d.names[l]));
  const next = area.cursor === null ? 'Son' : area.cursor > 5000 ? 'API sınırı' : area.cursor;
  summaries.push([slug,area.target,ready,slots,active.length+picks.length,items.filter(r=>r.state==='Bekliyor').length,area.scanned,next,listed && ready>=3 ? 'Hazır' : listed ? '3 profil gerekli' : 'Tanım gerekli']);
  total += ready;
  remaining += slots;
  target += area.target;
}
const table = (heads, lines) => [
  '| '+heads.join(' | ')+' |',
  '| '+heads.map(()=> '---').join(' | ')+' |',
  ...lines.map(line => '| '+line.map(md).join(' | ')+' |')
].join('\n');
const dailyFiles = await list(dir+'daily').catch(e=>{if(e.code==='ENOENT')return [];throw e;});
const daily = dailyFiles.at(-1);
const history = await Promise.all(dailyFiles.map(file=>json(dir+'daily/'+file)));
export const { candidates, selectionMode, phaseProgress } = inventorySelection(tasks, new Map(summaries.map(s=>[s[0],s[2]])), history);
const output = [
  '# VoyHaven · Otel SEO takibi',
  '**' + total + ' / ' + target + ' katalogda** · ' + remaining + ' eksik · ' + total*languages.length + ' uygun dil sayfası · ' + rows.size + ' farklı tesis kimliği',
  'Katalog sayısı yayın koşulunu karşılayan kaynak kayıtlarını gösterir. Canlı dağıtım ve arama motoru indeks durumu ayrı doğrulanır.',
  'İşlenen partiler — ' + batches.join(', ') + ' · [Çalışma yöntemi](../../docs/hotel-inventory.md)',
  ...(daily ? ['[Son otomasyon kaydı](daily/'+daily+')'] : []),
  '## İlk öncelik aşaması (Tayland ve Türkiye)',
  selectionMode === 'priority'
    ? 'Bangkok, İstanbul, Phuket ve Antalya kıyı adayları önce işlenir. En fazla 12 aday/gün, şehir başına 4; hedefe, deneme sınırına veya aday havuzunun sonuna ulaşıldığında diğer bölgelere geçilir.'
    : 'Dünya rotasyonu aktif. İlk öncelik aşaması tamamlandı ya da işlenebilir aday kalmadı.',
  table(['Bölge','İlk hedef (toplam)','Katalog','Denenen kimlik','Deneme sınırı','Durum'],
    phaseProgress.map(p=>[p.slug,p.target,p.ready,p.used,p.attemptCap,p.status])),
  '## Sıradaki otomatik grup (' + candidates.length + ' aday)',
  'Antalya’da yalnızca doğrulanmış kıyı tesisleri seçilir. Dünya rotasyonunda en fazla beş destinasyondan dörder aday seçilir. Son grupta yer almayan ve katalogda az profili olan bölgeler önceliklidir.',
  table(['Bölge','Kimlik','Otel','Durum'],candidates.map(r=>[r.slug,r.id,r.name,r.state])),
  '## İlk etap',
  table(['Bölge','Hedef','Katalog','Kalan','İş listesi','Bekleyen','Okunan','Sonraki offset','Şehir sayfası'],summaries),
  '## Otel kayıtları',
  'Sırada olanlar inceleme adaylarıdır. Yedekler ve bekleyen kayıtlar da aşağıda yer alır. Yıldız bilgisi sağlayıcıdan gelir ve seçimde yalnızca öncelik verir.',
];
const order = ['Katalog','İncelemede','Yeniden incele','Sırada','Duraklatıldı','Aday','Bekliyor','Elendi','Kaldırıldı'];
for (const {items,slug} of areas.values()) {
  items.sort((a,b)=>order.indexOf(a.state)-order.indexOf(b.state)||b.stars-a.stars);
  output.push('### '+slug, table(['Kimlik','Otel','★','Durum','Dil','Parti','Not veya son inceleme'],
    items.map(r=>[r.id,r.name,r.stars||'—',r.state==='Aday'?'Yedek':r.state,r.langs??'—',r.batch,r.reason])));
}
const report = output.join('\n\n')+'\n';
const path = dir+'README.md';
if (process.argv.includes('--check')) {
  assert(report === await readFile(path,'utf8'), 'Run node scripts/hotel-progress.mjs to update the hotel progress report');
} else await writeFile(path,report);
console.log({total, target, remaining, unique:rows.size, queue:tasks.length});
