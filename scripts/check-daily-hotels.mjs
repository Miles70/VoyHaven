import {readFileSync,readdirSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {supportedLanguages} from '../shared/languages.js';
const root='https://voyhaven.com';
const latest=readdirSync('seo/inventory/daily').filter(f=>f.endsWith('.json')).sort().at(-1);
const {results}=JSON.parse(readFileSync('seo/inventory/daily/'+latest));
const ids=results.filter(r=>r.profile).map(r=>r.id);
assert(ids.length<=20 && ids.every(id=>/^lp[a-z0-9]+$/.test(id)));
async function get(path) {
  await wait(350);
  const r=await fetch(root+path,{redirect:'error',signal:AbortSignal.timeout(20000)});
  assert.equal(r.status,200,path);
  assert(!/noindex/i.test(r.headers.get('x-robots-tag')||''), path);
  return r.text();
}
const locations=new Set();
if(ids.length){
  for(let attempt=0;attempt<12;attempt++){
    const index=await get('/sitemap.xml');
    locations.clear();
    for(const [,file] of index.matchAll(/<loc>https:\/\/voyhaven\.com(\/sitemaps\/pages-\d+\.xml)<\/loc>/g)){
      for(const [,url] of (await get(file)).matchAll(/<loc>([^<]+)<\/loc>/g)) locations.add(url);
    }
    if(ids.every(id=>locations.has(root+'/en/travel/hotels/'+id)))break;
    await wait(20000);
  }
}
for(const id of ids){
  const h=JSON.parse(readFileSync('seo/hotels/'+id+'.json'));
  for(const lang of supportedLanguages){
    const path='/'+lang+'/travel/hotels/'+id;
    assert(locations.has(root+path),'Missing from sitemap '+path);
    const html=await get(path);
    const data=html.match(/<script id="seo-page-data" type="application\/json">([\s\S]*?)<\/script>/);
    assert(data,'Missing HTML '+path);
    const page=JSON.parse(data[1]);
    assert(page.path===path && page.hotel?.id===id && page.intro===h.descriptions[lang],path);
    assert(html.match(/<link rel="canonical"[^>]*>/)?.[0].includes('href="'+root+path+'"'),path);
    assert.equal((html.match(/hreflang=/g)||[]).length,supportedLanguages.length+1,path);
    assert(!/<meta[^>]+noindex/i.test(html),path);
  }
  console.log('Verified',id,supportedLanguages.length);
}
console.log('Total live URLs',ids.length*supportedLanguages.length);
