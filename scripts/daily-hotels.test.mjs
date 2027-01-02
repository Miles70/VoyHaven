import {dailySelection,inventorySelection,verifiedResortLocation} from './hotel-rotation.mjs';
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
  assert.equal(new Set([...first,...next].map(r=>r.slug)).size,10);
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
   const location=area.slug==='maldives' || h.source.coastalLocality===h.city ? h.city+', '+area.names[lang] : area.names[lang];
   assert.equal(h.descriptions[lang],summary(lang,h.name,location,ids,src),h.id+' '+lang);
  }
 }
});

test('Turkey and Thailand have a bounded first phase, followed by worldwide rotation',()=>{
  const tasks=destinations.flatMap(d=>Array.from({length:32},(_,i)=>({
    id:d.slug+i,slug:d.slug,state:'Sırada'
  })));
  const originalReceipt={date:'2026-12-31',results:[{id:'paris0',area:'paris',profile:true}]};
  const first=inventorySelection(tasks,new Map([['phuket',3]]),[originalReceipt]);
  assert.equal(first.selectionMode,'priority');
  assert.equal(first.candidates.length,12);
  assert.equal(new Set(first.candidates.map(r=>r.id)).size,12);
  const phaseAreas=['bangkok','istanbul','phuket'];
  assert.deepEqual([...new Set(first.candidates.map(r=>r.slug))].sort(),phaseAreas);
  for(const slug of phaseAreas) assert.equal(first.candidates.filter(r=>r.slug===slug).length,4);
  // Partially rejected batch, including a duplicate historical ID: count attempted IDs
  // once, skip those IDs, and do not exceed the remaining city target.
  const partial={selectionMode:'priority',results:[
    ...first.candidates.map(r=>({id:r.id,area:r.slug,reason:'review held'})),
    {id:'bangkok0',area:'bangkok',reason:'review held'}
  ]};
  const nearTargets=new Map([['bangkok',11],['istanbul',12],['phuket',14]]);
  const next=inventorySelection(tasks,nearTargets,[originalReceipt,partial]);
  assert.equal(next.selectionMode,'priority');
  assert.equal(next.candidates.length,2);
  assert.deepEqual(next.candidates.map(r=>r.slug).sort(),['bangkok','phuket']);
  assert(next.candidates.every(r=>!first.candidates.some(old=>old.id===r.id)));
  assert.equal(next.phaseProgress.find(p=>p.slug==='bangkok').used,4);
  const reached=inventorySelection(tasks,new Map([['bangkok',12],['istanbul',12],['phuket',15]]),[partial]);
  assert.equal(reached.selectionMode,'worldwide');
  assert.equal(reached.candidates.length,20);
  assert(reached.candidates.some(r=>!phaseAreas.includes(r.slug)));
  assert(!reached.candidates.some(r=>r.slug==='antalya'));
  // Once worldwide starts, a subsequent catalog change cannot restart priority.
  const latched=inventorySelection(tasks,new Map(),[{selectionMode:'worldwide',results:reached.candidates.map(r=>({id:r.id,area:r.slug}))}]);
  assert.equal(latched.selectionMode,'worldwide');
  assert(latched.candidates.some(r=>!phaseAreas.includes(r.slug)));
});
test('Priority failure and depleted inventory do not stall the global queue',()=>{
  const others=destinations.filter(d=>!['bangkok','istanbul','phuket','antalya'].includes(d.slug))
    .flatMap(d=>Array.from({length:5},(_,i)=>({id:d.slug+i,slug:d.slug,state:'Sırada'})));
  const bangkok=Array.from({length:32},(_,i)=>({id:'bangkok'+i,slug:'bangkok',state:'Sırada'}));
  const targets=new Map([['istanbul',12],['phuket',15]]);
  const failures=[{selectionMode:'priority',results:bangkok.slice(0,24).map(r=>({id:r.id,area:r.slug,reason:'photo'}))}];
  const capped=inventorySelection([...others,...bangkok],targets,failures);
  assert.equal(capped.selectionMode,'worldwide');
  assert.equal(capped.phaseProgress.find(p=>p.slug==='bangkok').status,'Deneme sınırı');
  // A new city cannot establish three eligible profiles with two remaining attempts.
  const nearlyCapped=[{selectionMode:'priority',results:bangkok.slice(0,22).map(r=>({id:r.id,area:r.slug,reason:'hold'}))}];
  const skip=inventorySelection([...others,...bangkok],targets,nearlyCapped);
  assert.equal(skip.selectionMode,'worldwide');
  const noCandidates=inventorySelection([...others,...bangkok.slice(0,2)],targets);
  assert.equal(noCandidates.selectionMode,'worldwide');
  assert.equal(noCandidates.candidates.length,20);
  assert(noCandidates.candidates.every(r=>r.slug!=='bangkok'));
  const stillAvailable=inventorySelection([...others,...bangkok],targets,[{selectionMode:'priority',results:bangkok.slice(0,20).map(r=>({id:r.id,area:r.slug,reason:'hold'}))}]);
  assert.equal(stillAvailable.selectionMode,'priority');
  assert.equal(stillAvailable.candidates.length,4);
  assert(stillAvailable.candidates.every(r=>r.slug==='bangkok' && Number(r.id.slice(7))>=20));
});

test('Reviewed Phuket resort locations require matching ID, locality, country and nearby coordinates',()=>{
  const {phuketCoastalResorts} = JSON.parse(readFileSync('seo/inventory/batches/VH-007.json','utf8'));
  for (const resort of phuketCoastalResorts) {
    const candidate = {slug:'phuket', coastalResort:resort};
    assert.ok(verifiedResortLocation(candidate,resort));
    for (const change of [{id:'lpother'},{city:'Phuket'},{country:'MY'},{latitude:null},{longitude:99}]) {
      assert.ok(!verifiedResortLocation(candidate,{...resort,...change}));
    }
    assert.ok(!verifiedResortLocation({...candidate,slug:'bangkok'},resort));
  }
});

test('Antalya admits reviewed coastal localities while preserving the four-area rotation',()=>{
  const counts=new Map([['antalya',33],['phuket',8],['bangkok',6],['istanbul',8]]);
  const resorts=JSON.parse(readFileSync('seo/inventory/batches/VH-008.json')).antalyaCoastalResorts;
  const tasks=resorts.map(source=>({id:source.id,slug:'antalya',state:'Sırada',coastalResort:source}));
  for(const task of tasks){
    assert(verifiedResortLocation(task,task.coastalResort));
    for(const change of [{id:'other'},{city:'Antalya'},{country:'TH'},{latitude:null},{longitude:30.6}]){
      assert(!verifiedResortLocation(task,{...task.coastalResort,...change}));
    }
  }
  tasks.push({id:'city',slug:'antalya',state:'Sırada'});
  for(const slug of ['phuket','bangkok','istanbul']){
    for(let i=0;i<5;i++) tasks.push({id:slug+i,slug,state:'Sırada'});
  }
  const {candidates}=inventorySelection(tasks,counts);
  assert.equal(candidates.length,12);
  assert.equal(new Set(candidates.map(c=>c.slug)).size,4);
  assert.deepEqual(candidates.filter(c=>c.slug==='antalya').map(c=>c.id),resorts.map(c=>c.id));
});
