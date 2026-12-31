import { informationPaths } from '../seo/information-locales.js';
import { startSeoTestServer } from './seo-test-server.mjs';
import { travelGuide } from "../seo/guides.js";
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { buildPages, SITE_URL, eligibleHotel } from '../seo/model.js';
import { languages, copy } from '../seo/copy.js';
import { hotelFactsChanged } from '../seo/hotel-refresh.js';
import { appPolicy, searchKeys } from '../seo/app-policy.js';
import handler from '../api/page.js';
import { escapeHtml, safeJson } from '../seo/html.js';
import { homeBookingCopy } from '../shared/home-booking-copy.js';
const visibleText = text => text.replaceAll('&','&amp;').replaceAll("'",'&#x27;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const hotels = await Promise.all((await readdir('seo/hotels')).filter(f => f.endsWith('.json')).map(async f => JSON.parse(await readFile(`seo/hotels/${f}`, 'utf8'))));
const pages = buildPages(hotels);
assert.ok(pages.length > 0 && pages.length % languages.length === 0);
const paths = new Set(pages.map(p => p.path));
assert.equal(paths.size, pages.length);
for (const h of hotels) {
 assert.ok(eligibleHotel(h));
 assert.equal(createHash('sha256').update(h.source.description).digest('hex'), h.source.descriptionHash);
 assert.equal(eligibleHotel({ ...h, source: { ...h.source, environment: 'sandbox' } }), false);
 assert.equal(eligibleHotel({ ...h, descriptions: { en: h.descriptions.en } }), false);
 assert.equal(eligibleHotel({ ...h, deletedAt: '2026-10-08' }), false);
 assert.equal(eligibleHotel({ ...h, published: false }), false);
}
for (const lang of languages) {
 assert.equal(pages.filter(p => p.lang === lang).length, pages.length / languages.length);
 assert.ok(Object.values(copy[lang]).every(value => typeof value === 'string' && value.length));
}
for (const page of pages) {
 const html = await readFile(`dist/${page.path.slice(1)}.html`, 'utf8');
 assert.equal((html.match(/<link rel="canonical"/g) || []).length, 1);
 assert.ok(html.includes(`href="${SITE_URL}${page.path}"`));
 assert.ok(html.includes(`lang="${page.lang}"`));
 assert.ok(!/rotavoy/i.test(html));
 assert.ok(html.includes('/brand/voyhaven-angel-v-v4.png'), `Current emblem missing: ${page.path}`);
 assert.ok(html.includes('/brand/voyhaven-horizontal-v3.png'), `Current brand missing: ${page.path}`);
 assert.ok(!html.includes('/brand/voyhaven-favicon.svg'), `Old header brand: ${page.path}`);
 assert.ok(html.includes('property="og:site_name" content="VoyHaven"'));
 assert.ok(html.includes(`property="og:url" content="${SITE_URL}${page.path}"`));
 assert.ok(html.includes(`dir="${page.lang === 'ar' ? 'rtl' : 'ltr'}"`));
 assert.ok(html.includes('<h1>') && html.includes('application/ld+json'));
 assert.equal((html.match(/hreflang=/g) || []).length, languages.length + 1);
 assert.ok(!html.includes('noindex') && !html.includes('<!--seo-'));
 const data = JSON.parse(html.match(/<script id="seo-page-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
 assert.equal(data.path, page.path);
 const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 assert.ok(!JSON.stringify(schema).includes('Offer') && !JSON.stringify(schema).includes('AggregateRating'));
 for (const a of page.alternates) {
  assert.ok(paths.has(a.path));
  const target = pages.find(p => p.path === a.path);
  assert.ok(target.alternates.some(back => back.path === page.path));
 }
 for (const match of html.matchAll(/href="(\/[^"?#]+)"/g)) {
  if (match[1].startsWith('/assets/') || match[1].startsWith('/brand/')) continue;
  assert.ok(paths.has(match[1]), `Broken SEO link ${page.path} -> ${match[1]}`);
 }
 const withoutScripts = html.replace(/<script[\s\S]*?<\/script>/g, '');
 assert.ok(withoutScripts.includes(visibleText(page.title)));
 if (['hotels', 'flights'].includes(page.kind)) {
  for (const section of travelGuide(page.kind, page.lang).sections) assert.ok(withoutScripts.includes(section.text.replaceAll('&', '&amp;').replaceAll("'", '&#x27;').replaceAll('"', '&quot;')));
 }
 if (page.kind === 'flights') {
  assert.equal(page.flightTopics.length, 6);
  assert.equal(new Set(page.flightTopics.map(topic => topic.id)).size, 6);
  assert.equal(schema['@graph'][0].hasPart.length, 6);
  for (const topic of page.flightTopics) {
   assert.ok(withoutScripts.includes(`id="${topic.id}"`));
   assert.ok(withoutScripts.includes(`href="#${topic.id}"`));
   assert.ok(withoutScripts.includes(topic.title.replaceAll('&', '&amp;').replaceAll("'", '&#x27;')));
   assert.ok(withoutScripts.includes(topic.body.replaceAll('&', '&amp;').replaceAll("'", '&#x27;')));
  }
 }
 if (page.kind === 'hotel') {
  assert.ok(withoutScripts.includes(visibleText(page.hotel.address)));
  assert.ok(withoutScripts.includes(visibleText(page.intro)));
  assert.ok(withoutScripts.includes(visibleText(copy[page.lang].sourceNote)));
  assert.ok(!/sağlayıcıdan|from the provider|vom Anbieter|du fournisseur|поставщиком|من المورد|del proveedor|do fornecedor|dal fornitore|来自供应商|afkomstig van de aanbieder|leverandøren|leverantören|palveluntarjoajalta|提供元|제공업체/.test(copy[page.lang].sourceNote));
  assert.ok(page.destinationLinks.length >= 9);
  assert.ok(page.routeLinks.length >= 10);
  assert.equal(new Set(page.destinationLinks.map(link=>link.href)).size,page.destinationLinks.length);
  assert.equal(new Set(page.routeLinks.map(link=>link.href)).size,page.routeLinks.length);
  for (const link of page.destinationLinks) {
   const parsed = new URL(link.href, SITE_URL);
   if (parsed.pathname === '/hotels') {
    assert.equal(parsed.searchParams.get('lang'),page.lang);
    assert.ok(parsed.searchParams.get('cityName') && /^[A-Z]{2}$/.test(parsed.searchParams.get('countryCode')));
   } else assert.ok(paths.has(link.href) && link.href.startsWith('/'+page.lang+'/hotels/'));
   assert.ok(withoutScripts.includes(`href="${escapeHtml(link.href)}"`));
  }
  for(const link of page.routeLinks){
   assert.ok(paths.has(link.href) && link.href.startsWith('/'+page.lang+'/flights/'));
   assert.ok(withoutScripts.includes(`href="${link.href}"`));
  }
  for(const route of ['lhr-cdg','cdg-bcn','dxb-lhr','ist-fco']) assert.ok(page.routeLinks.some(l=>l.href===`/${page.lang}/flights/${route}`));
 }
 if (page.kind === 'route') assert.ok(withoutScripts.includes(page.route.from) && withoutScripts.includes(page.route.to));
}
assert.equal(await readFile('dist/google2fd19590f23b16c5.html', 'utf8'), await readFile('public/google2fd19590f23b16c5.html', 'utf8'));
assert.equal(SITE_URL, 'https://voyhaven.com');
assert.equal(copy.tr.sourceNote,'Hizmetlerin kapsamı ve ek ücretler oda teklifine göre değişebilir.');
assert.equal(copy.en.sourceNote,'Services and additional charges may vary by room offer.');
const baros = hotels.find(h=>h.id==='lp39ce1');
assert.match(baros.descriptions.tr,/Beyaz kumlu plaj.*suyun üzerinde.*Sonsuzluk havuzunda.*bazı villalarda küçük havuzlar/);
assert.match(baros.descriptions.en,/white sandy beach.*over the water.*infinity pool.*some villas also feature a plunge pool/);
const shell = await readFile('index.html', 'utf8');
assert.ok(!/rotavoy/i.test(shell));
assert.ok(shell.includes('property="og:site_name" content="VoyHaven"'));
assert.ok(shell.includes('property="og:url" content="https://voyhaven.com/en"'));
assert.equal((await request('/admin')).body.match(/property="og:site_name"/g).length, 1);
assert.ok(!shell.match(/<div id="root"[^>]*>([\s\S]*?)<\/div>/)[1].replace(/<noscript>[\s\S]*?<\/noscript>/, '').trim());
assert.ok((await readFile('dist/robots.txt', 'utf8')).includes('Sitemap: https://voyhaven.com/sitemap.xml'));
const index = await readFile('dist/sitemap.xml', 'utf8');
assert.ok(index.includes('<sitemapindex'));
let locations = [];
for (const match of index.matchAll(/<loc>([^<]+)<\/loc>/g)) {
 const file = await readFile(`dist${new URL(match[1]).pathname}`, 'utf8');
 const locs = [...file.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
 locations.push(...locs);
 assert.ok(locs.length <= 50000 && Buffer.byteLength(file) < 50 * 1024 * 1024);
}
for (const path of paths) assert.ok(locations.includes(SITE_URL + path));
assert.ok(locations.every(url => !/checkout|account|admin/.test(url)));
for (const url of locations.filter(url => url.includes('?'))) {
 const parsed = new URL(url);
 assert.ok(informationPaths.includes(parsed.pathname));
 assert.deepEqual([...parsed.searchParams.keys()], ['lang']);
 assert.ok(languages.includes(parsed.searchParams.get('lang')));
}
assert.equal(locations.length, pages.length + informationPaths.length * languages.length);
const published = hotels.map(h => h.id);
const config = JSON.parse(await readFile('vercel.json', 'utf8'));
// Old-domain forwarding is intentionally absent from the active project.
assert.equal(config.redirects?.length || 0, 0);
assert.ok(!/rotavoy/i.test(JSON.stringify(config)));
for (const key of searchKeys) {
 assert.ok(config.headers.some(rule => rule.has.some(match => match.type === 'query' && match.key === key) && rule.headers.some(header => header.key === 'X-Robots-Tag' && header.value.includes('noindex'))));
 assert.ok(appPolicy('/hotels', `${key}=example`, published).noIndex);
}
assert.ok(appPolicy('/privacy', 'lang=tr').title.includes('Gizlilik'));
assert.ok(appPolicy('/privacy', 'lang=de').title.includes('Datenschutz'));
const existing = hotels[0], provider = { ...existing, main_photo: existing.image };
assert.equal(hotelFactsChanged(existing, provider, existing.source.descriptionHash), false);
for (const [key, value] of Object.entries({ name: 'Updated', address: 'Updated', city: 'Updated', country: 'GB', main_photo: 'https://example.com/new.jpg', stars: 4, latitude: 1, longitude: 1 })) assert.equal(hotelFactsChanged(existing, { ...provider, [key]: value }, existing.source.descriptionHash), true);
assert.equal(hotelFactsChanged(existing, provider, 'changed-description'), true);
for (const [path, search] of [['/flights', 'departure=2099-01-01'], ['/travel/checkout',''], ['/flights/checkout',''], ['/account',''], ['/admin',''], ['/hotels','cityName=Antalya'], ['/travel/hotels/lp55de7','checkin=2099-01-01'], ['/not-a-page',''], ['/en/hotels/not-a-city','']]) assert.ok(appPolicy(path, search, published).noIndex);
assert.equal(appPolicy('/not-a-page', '', published).status, 404);
assert.equal(appPolicy('/travel/hotels/lp55de7', 'lang=tr', published).canonical, SITE_URL + '/tr/travel/hotels/lp55de7');
for (const path of ['/flights', '/hotels']) {
 for (const search of ['', 'lang=tr', 'utm_source=menu']) {
  assert.equal(appPolicy(path, search, published).redirect, undefined);
  assert.equal(appPolicy(path, search, published).status, 200);
 }
}
assert.equal(appPolicy('/travel/hotels/lp55de7', '', published).redirect, '/en/travel/hotels/lp55de7');
assert.equal(appPolicy('/travel', 'cityName=Antalya', published).redirect, '/?cityName=Antalya');
assert.ok(!safeJson({ title: '</script><script>alert(1)</script>' }).includes('<'));
async function request(path) {
 const url = new URL(path, SITE_URL);
 const internal = `/api/page?${new URLSearchParams({ path: url.pathname.slice(1), ...Object.fromEntries(url.searchParams) })}`;
 const headers = {}, result = {};
 const response = { setHeader: (key, value) => { headers[key] = value; }, status: code => { result.status = code; return response; }, send: body => { result.body = body; }, end: () => {} };
 await handler({ url: internal }, response);
 return { ...result, headers };
}
for (const path of ['/account','/travel/checkout','/flights/checkout','/flights?departure=2099-01-01','/missing','/de/hotels/missing']) {
 const r = await request(path);
 assert.equal(r.status, path.includes('missing') ? 404 : 200);
 assert.equal(r.headers['X-Robots-Tag'], 'noindex, follow');
 assert.ok(r.body.includes('content="noindex, follow"'));
 assert.equal((r.body.match(/rel="canonical"/g) || []).length, 1);
 assert.ok(r.body.includes('property="og:site_name" content="VoyHaven"'));
 assert.ok(!/rotavoy/i.test(r.body));
}
assert.equal((await request('/flights')).status, 200);
assert.equal((await request('/flights?lang=tr')).headers['Cache-Control'], 'private, no-store');
console.log(`SEO passed: ${pages.length} JavaScript-free HTML pages, ${languages.length} languages, reciprocal hreflang, canonical, schema, links, sitemap, publication gates, redirects, HTTP 404 and private noindex.`);
for (const lang of languages) {
 const root = await request(`/?lang=${lang}`);
 assert.equal(root.status, 200);
 assert.ok(root.body.includes('<div id="root" translate="no" class="notranslate"><noscript><main>'), "Initial home fallback must stay hidden when JavaScript is enabled");
 assert.ok(root.body.includes(`<h1>${copy[lang].homeTitle.replaceAll('&', '&amp;').replaceAll("'", '&#39;')}</h1>`));
 assert.ok(root.body.includes(`<p>${escapeHtml(homeBookingCopy[lang])}</p>`));
 const canonicalHome = await readFile(`dist/${lang}.html`, 'utf8');
 assert.ok(canonicalHome.includes(`<p>${escapeHtml(homeBookingCopy[lang])}</p>`));
 const home = pages.find(page => page.kind === 'home' && page.lang === lang);
 assert.ok(home.destinationLinks.length >= 9);
 for (const [slug, city, country] of [['bangkok','Bangkok','TH'],['rio-de-janeiro','Rio de Janeiro','BR'],['da-nang','Da Nang','VN'],['siem-reap','Siem Reap','KH']]) {
  const enough=hotels.filter(h=>h.destination===slug && eligibleHotel(h)).length>=3;
  assert.equal(paths.has(`/${lang}/hotels/${slug}`),enough,'Premature city landing '+slug);
  for (const source of [home,pages.find(p=>p.kind==='hotel' && p.lang===lang)]) {
   const link=source.destinationLinks.find(({href})=>href===`/${lang}/hotels/${slug}` ||
     new URL(href,SITE_URL).searchParams.get('cityName')===city);
   assert.ok(link,'Missing global destination '+slug);
   if(enough) assert.equal(link.href,`/${lang}/hotels/${slug}`);
   else {
    const url=new URL(link.href,SITE_URL);
    assert.equal(url.pathname,'/hotels');
    assert.deepEqual(Object.fromEntries(url.searchParams),{lang,cityName:city,countryCode:country});
    assert.ok(appPolicy('/hotels',url.searchParams.toString(),published).noIndex);
   }
  }
 }
 for (const city of ['dubai', 'paris', 'phuket', 'new-york']) {
  assert.ok(home.destinationLinks.some(({href}) => href === `/${lang}/hotels/${city}` ||
   new URL(href, SITE_URL).searchParams.get('cityName')?.toLowerCase().replaceAll(' ', '-') === city));
 }
 if (['en','tr'].includes(lang)) {
  assert.match(home.title, /worldwide|dünya/i);
  assert.doesNotMatch(home.intro, /compare|karşılaştır/i);
 }
 for (const link of [...home.destinationLinks, ...home.cards.slice(0, 3)]) {
  assert.ok(root.body.includes(`href="${link.href.replaceAll('&', '&amp;')}"`));
  assert.ok(canonicalHome.includes(`href="${link.href.replaceAll('&', '&amp;')}"`));
 }
 assert.ok(root.body.includes(`<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`));
 assert.ok(root.body.includes(`rel="canonical" href="${SITE_URL}/${lang}"`));
 assert.equal(root.headers['Cache-Control'], 'private, no-store');
 assert.equal((root.body.match(/name="robots"/g) || []).length, 1);
 const privatePage = await request(`/account?lang=${lang}`);
 assert.ok(privatePage.body.includes(`<html lang="${lang}"`));
 assert.equal(privatePage.headers['X-Robots-Tag'], 'noindex, follow');
}
assert.equal(appPolicy('/missing').title, '404 | VoyHaven');

for (const lang of languages) {
 for (const path of informationPaths) {
  const r = await request(`${path}?lang=${lang}`);
  const canonical = SITE_URL + path + (lang === 'en' ? '' : `?lang=${lang}`);
  assert.ok(r.body.includes(`rel="canonical" href="${canonical}"`));
  assert.ok(/<h1[ >]/.test(r.body), `${path}: missing server-rendered content`);
  assert.equal((r.body.match(/hreflang=/g) || []).length, languages.length + 1);
 }
}

for (const [input, expected] of [['no-NO','nb'],['JA-jp','ja'],['ko_KR','ko'],['unknown','en']]) {
 assert.equal(appPolicy('/account', `lang=${input}`).lang, expected);
}
assert.equal(appPolicy('/ja/missing').lang, 'ja');

// Exercise the emitted public directory, not only the function in-process.
// A successful function unit test previously hid a missing dist/index.html.
const publicEntry = await readFile('dist/index.html', 'utf8');
assert.ok(publicEntry.includes('id="root"'));
assert.ok(/<script[^>]+src="\/assets\//.test(publicEntry));
assert.ok(publicEntry.includes('<noscript>'));
assert.ok(publicEntry.includes(`<p>${escapeHtml(homeBookingCopy.en)}</p>`));
assert.ok(publicEntry.includes('href="/en/hotels/antalya"'));
assert.ok(publicEntry.includes('href="/en/travel/hotels/lp55de7"'));
const hosting = await startSeoTestServer();
try {
 for (const path of ['/', '/?lang=pl', '/?cityName=Antalya&lang=pl']) {
  const response = await fetch(hosting.base + path);
  assert.equal(response.status, 200, `Public entry missing: ${path}`);
  assert.equal(await response.text(), publicEntry, `Root must work from the public Vite entry: ${path}`);
  if (path.includes('cityName')) assert.ok(response.headers.get('x-robots-tag')?.includes('noindex'));
 }
 for (const path of ['/pl','/pl/hotels','/pl/flights','/pl/travel/hotels/lp55de7','/about?lang=pl','/contact?lang=pl']) {
  const response = await fetch(hosting.base + path);
  assert.equal(response.status, 200, path);
  assert.ok((await response.text()).includes('<html lang="pl"'), path);
 }
 const missing = await fetch(hosting.base + '/pl/missing-hosting-check');
 assert.equal(missing.status, 404);
} finally { await hosting.close(); }
console.log('Public hosting regression passed: static Vite root, Polish SEO, dynamic information pages and real HTTP 404.');
