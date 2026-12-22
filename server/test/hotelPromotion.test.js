import test from 'node:test';
import assert from 'node:assert/strict';
import { hotelPromotion } from '../src/services/hotelPromotion.js';
import { showcaseDeals, dealLabels, allDealsLabel, dealPool, rememberDeals } from '../../src/services/hotelDeals.js';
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

test('rotate worldwide catalogs, respect exclusions and cap an individual quote at 200 IDs', async () => {
  const cities = new Set();
  const catalog = async ({cityName}) => {
    cities.add(cityName);
    return {hotelIds:Array.from({length:100}, (_,i)=>cityName+i)};
  };
  const excluded = new Set(['lp397a8']);
  const first = await dealPool(catalog,excluded,0);
  assert.equal(first.size,161);
  assert.equal(first.has('lp397a8'),false);
  rememberDeals(Array.from({length:54},(_,i)=>({hotelId:'observed-'+i})));
  for(let slot=1;slot<8;slot++) {
    const next = await dealPool(catalog,new Set(),slot*600000);
    assert.equal(next.size,200);
    assert.ok(next.has('observed-53'));
  }
  assert.equal(cities.size,48);
  const partial = await dealPool(async () => { throw new Error('unavailable'); },excluded,7200000);
  assert.ok(partial.has('lp2ef23'));
  assert.ok(partial.has('observed-53'));
  assert.equal(partial.has('lp397a8'),false);
});

test('the full deals grid keeps more than 15 verified properties without duplicates',()=>{
  const discounted = {suggestedSellingPrice:usd(80), promotion:expected};
  const list = Array.from({length:27},(_,i)=>({hotelId:'h'+i,main_photo:'photo',offer:discounted}));
  assert.equal(showcaseDeals([...list,...list]).length,27);
  for(const lang of supportedLanguages) assert.ok(allDealsLabel(lang));
});
