import test from 'node:test';
import assert from 'node:assert/strict';
import { hotelPromotion } from '../src/services/hotelPromotion.js';
import { showcaseDeals, dealLabels } from '../../src/services/hotelDeals.js';
import { defaultHotelFilters, filterHotelResults } from '../../src/services/hotelDiscovery.js';
import { supportedLanguages } from '../../shared/languages.js';

const usd = amount => ({ amount, currency:'USD' });
const offer = {offerRetailRate:usd(80), offerInitialPrice:usd(100)};
const expected = {original:100,percent:20};

test('compare public amounts on one offer and round percentage down',()=>{
  assert.deepEqual(hotelPromotion(offer),expected);
  assert.deepEqual(hotelPromotion({...offer,offerRetailRate:usd(80.01)}),{original:100,percent:19});
  for(const initial of [usd(80),usd(70),usd(NaN),usd(Infinity),{amount:100,currency:'EUR'},[usd(100),usd(120)],undefined]){
    assert.equal(hotelPromotion({...offer,offerInitialPrice:initial}),null);
  }
});
test('require complete same-currency totals matching the offered price',()=>{
  const rate = {retailRate:{initialPrice:[usd(50)],total:[usd(40)]}};
  const room = {offerRetailRate:usd(80),rates:[rate,rate]};
  assert.deepEqual(hotelPromotion(room),expected);
  assert.equal(hotelPromotion({...room,rates:[rate]}),null);
  assert.equal(hotelPromotion({...room,rates:[rate,{}]}),null);
  const retailRate = {suggestedSellingPrice:[usd(100)],total:[usd(80)]};
  const legacy = {...room,rates:[{retailRate}]};
  assert.equal(hotelPromotion(legacy),null);
  retailRate.promotions=[{discount:20}];
  assert.deepEqual(hotelPromotion(legacy),expected);
});
test('select the cheapest eligible deal without mutating the ordinary showcase',()=>{
  const regular={suggestedSellingPrice:usd(55)};
  const special={suggestedSellingPrice:usd(80),promotion:expected};
  const hotel={hotelId:'a',main_photo:'photo',offer:regular,offers:[regular,special],name:'A'};
  const plain={hotelId:'b',offer:regular,name:'B'};
  const list=[hotel,plain];
  assert.deepEqual(showcaseDeals([plain]),[]);
  assert.equal(showcaseDeals([...list,hotel]).length,1);
  assert.equal(showcaseDeals(list)[0].offer,special);
  assert.equal(filterHotelResults(list,defaultHotelFilters)[0].offer,regular);
  const filters={...defaultHotelFilters,dealsOnly:true};
  assert.deepEqual(filterHotelResults(list,filters)[0].offers,[special]);
  assert.equal(filterHotelResults(list,{...filters,maxPrice:'60'}).length,0);
  assert.equal(hotel.offer,regular);
  assert.equal(hotel.offers.length,2);
  for(const lang of supportedLanguages) assert.equal(dealLabels(lang).length,6);
});
