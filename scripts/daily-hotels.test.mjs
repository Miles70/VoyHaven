import test from 'node:test';
import assert from 'node:assert/strict';
import {amenities,summary} from './hotel-copy.mjs';
import {supportedLanguages} from '../shared/languages.js';
import {destinations} from '../seo/destinations.js';
import {readFileSync} from 'node:fs';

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
