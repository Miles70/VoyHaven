import {dailySelection} from './hotel-rotation.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {amenities,summary,hotelHighlights,highlightSentence} from './hotel-copy.mjs';
import {supportedLanguages} from '../shared/languages.js';
import {destinations} from '../seo/destinations.js';
import {readFileSync,readdirSync} from 'node:fs';

test('No features inferred from exclusions, places nearby or a name',()=>{
  assert.deepEqual(amenities('No spa. Nearby restaurants. Outdoor pool closed. Some rooms have balconies. Garden Hotel.'),[]);
  assert.deepEqual(amenities('An indoor swimming pool and sauna.'),[4,8]);
});
test('All planned destinations and feature labels have complete language coverage',()=>{
  const plan=JSON.parse(readFileSync('seo/inventory/plan.json','utf8'));
  for(const p of plan){
    const d=destinations.find(d=>d.slug===p.slug);
    assert.equal(d.country,p.country);
    for(const lang of supportedLanguages) {
      assert(d.names[lang]?.trim());
      const copy=summary(lang,'Test Hotel',d.names[lang],Array.from({length:27},(_,i)=>i));
      assert(copy.includes('Test Hotel') && !/undefined|%|@/.test(copy));
    }
  }
});

test('Daily rotation respects destination caps, pauses Antalya and rotates after a receipt',()=>{
  const tasks=destinations.flatMap(d=>Array.from({length:7},(_,i)=>({
    id:d.slug+i,slug:d.slug,state:'Sırada'
  })));
  const first=dailySelection(tasks,new Map());
  assert.equal(new Set(first.map(r=>r.id)).size,20);
  const areas=new Set(first.map(r=>r.slug));
  assert.equal(areas.size,5);
  for(const slug of areas) assert.equal(first.filter(r=>r.slug===slug).length,4);
  const next=dailySelection(tasks.filter(r=>!first.includes(r)),new Map([...areas].map(s=>[s,4])),first.map(r=>({area:r.slug})));
  assert.equal(new Set([...first,...next].map(r=>r.slug)).size,9);
  assert(![...first,...next].some(r=>r.slug==='antalya'));
  const few=tasks.filter(r=>r.slug==='dubai').slice(0,2);
  assert.deepEqual(dailySelection(few,new Map()),[]);
  assert.deepEqual(dailySelection(few,new Map([['dubai',3]])),few);
});

test('Hotel detail claims are explicit, qualified and localized',()=>{
  assert.deepEqual(hotelHighlights('No rooftop pool. A nearby cafe. There is a closed kids club. Some rooms feature a rooftop pool.'),[]);
  const source='Villas perched over-water with private sun decks. Many villas feature a plunge pool and spa bath. Enjoy an infinity pool.';
  const ids=hotelHighlights(source);
  assert.deepEqual(ids,[0,1,3]);
  assert.match(highlightSentence('tr',ids),/su üstü villa seçenekleri.*bazı villalarda küçük havuzlar.*sonsuzluk havuzu/);
  assert.match(highlightSentence('en',ids),/overwater villas.*some villas.*infinity pool/);
  assert.match(highlightSentence('en',hotelHighlights('A seasonal outdoor swimming pool. Some rooms even feature balconies or pool views.')),/seasonal.*some rooms/);
  for(const lang of supportedLanguages){
    const t=summary(lang,'Test Hotel','Location',[9,15,23],source);
    assert(t.includes('Test Hotel') && !/undefined|%|@/.test(t));
    assert(t !== highlightSentence(lang,ids));
    assert(!/undefined|Other highlights include|Öne çıkan diğer özellikler/.test(t));
  }
});

test('Narrative signatures retain room qualifiers and require explicit evidence',()=>{
 const actual='Villas nestled by a white sandy beach or perched over-water with a private sun deck. Many villas feature a plunge pool and spa bath. The Spa is open. Enjoy an infinity pool. Choose from restaurants and bars.';
 const evidence=hotelHighlights(actual);
 assert.deepEqual(evidence,[0,1,3,17]);
 const ids=amenities(actual);
 const tr=summary('tr','Sample Hotel','Male City, Maldivler',ids,actual);
 assert.match(tr,/Beyaz kumlu plaj.*suyun üzerinde.*Sonsuzluk havuzunda.*bazı villalarda küçük havuzlar/);
 const en=summary('en','Sample Hotel','Male City, Maldives',ids,actual);
 assert.match(en,/white sandy beach.*over the water.*infinity pool.*some villas also feature a plunge pool/);
 const hypothetical=summary('en','Sample Hotel','Paris', [9,15,23], 'No overwater villas. No rooftop pool. No private pool. Not located just 100 ft from the Opéra Garnier and Opera Metro Station.');
 assert.doesNotMatch(hypothetical,/overwater|over the water|rooftop|private pool|Opéra Garnier/i);
});

test('Published automatic profiles are reproducible from stored source descriptions in all languages',()=>{
 for(const file of readdirSync('seo/hotels').filter(name=>name.endsWith('.json'))){
  const h=JSON.parse(readFileSync('seo/hotels/'+file,'utf8'));
  if(!h.source?.reviewBatch?.startsWith('AUTO-')) continue;
  const area=destinations.find(d=>d.slug===h.destination);
  const src=h.source.description.replaceAll(h.name,'');
  const ids=amenities(src);
  for(const lang of supportedLanguages){
   const location=area.slug==='maldives' ? h.city+', '+area.names[lang] : area.names[lang];
   assert.equal(h.descriptions[lang],summary(lang,h.name,location,ids,src),h.id+' '+lang);
  }
 }
});
