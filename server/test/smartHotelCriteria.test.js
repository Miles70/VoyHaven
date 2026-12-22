import assert from 'node:assert/strict';
import test from 'node:test';
import { smartHotelCriteria, smartProviderFilters, smartSearchScope, verifySmartRates } from '../src/services/smartHotelCriteria.js';

const stay = { checkin: '2027-06-10', checkout: '2027-06-12' };
function offer(id, amount, boardType, currency = 'USD') {
  return { offerId: id, offerRetailRate: { amount, currency }, rates: [{ boardType }] };
}
const hotels = [
  { id: 'five', stars: 5, rating: 7.2 }, { id: 'four', stars: 4, rating: 9.9 }, { id: 'unknown', rating: 5 },
];
const offers = [offer('cheap-room', 100, 'RO'), offer('board', 290, 'AI'), offer('expensive', 340, 'AI'), offer('other-currency', 60, 'AI', 'EUR')];
const result = { hotels, data: hotels.map(h => ({ hotelId: h.id, roomTypes: offers })) };
const catalog = async () => ({ data: [{ id: 'five', facilityIds: [104, 146] }, { id: 'four', facilityIds: [301] }] });

test('Turkish and English hard criteria select only a bookable matching meal at its actual stay price', async () => {
  for (const query of ['Antalya 5 yıldızlı HER ŞEY DAHİL havuzlu denize sıfır gecelik en fazla 150 USD',
    '5-star beachfront hotels with a pool in Antalya, all-inclusive, up to USD 150 per night']) {
    const c = smartHotelCriteria(query);
    assert.deepEqual(smartProviderFilters(c), { starRating: [5], boardType: 'AI', facilities: [146] });
    assert.match(c.prompt, /Antalya/);
    const filtered = await verifySmartRates(result, c, stay, catalog);
    assert.deepEqual(filtered.data.map(h => [h.hotelId, h.roomTypes.map(o => o.offerId)]), [['five', ['board']]]);
  }
});

test('star class, pool, beach, meal and stay budgets are independently enforced', async () => {
  for (const [query, expected] of [['five star hotels', ['five']], ['havuzlu otel', ['five', 'four']],
    ['beachfront', ['five']], ['her şey dahil', ['five', 'four', 'unknown']]]) {
    const filtered = await verifySmartRates(result, smartHotelCriteria(query), stay, catalog);
    assert.deepEqual(filtered.hotels.map(h => h.id), expected);
  }
  for (const query of ['under USD 150 total', 'toplam en fazla 150 dolar']) {
    const filtered = await verifySmartRates(result, smartHotelCriteria(query), stay, catalog);
    assert.deepEqual(filtered.data[0].roomTypes.map(o => o.offerId), ['cheap-room']);
  }
  const mixed = { hotels, data: [{ hotelId: 'five', roomTypes: [{ ...offers[1], rates: [{ boardType: 'AI' }, { boardType: 'RO' }] }] }] };
  assert.equal((await verifySmartRates(mixed, smartHotelCriteria('all inclusive'), stay, catalog)).data.length, 0);
});

test('minimum star qualifiers preserve better classifications; exact five still excludes everything else', async () => {
  for (const query of ['Antalya en az 4 yıldızlı oteller', 'at least 4 stars in Barcelona', 'Paris 4 stars or more']) {
    const criteria = smartHotelCriteria(query);
    assert.deepEqual(smartProviderFilters(criteria).starRating, [4, 4.5, 5]);
    assert.deepEqual((await verifySmartRates(result, criteria, stay, catalog)).hotels.map(h => h.id), ['five', 'four']);
  }
  assert.deepEqual(smartProviderFilters(smartHotelCriteria('5 yıldızlı oteller')).starRating, [5]);
});
test('grouped, decimal, and inflected Turkish budgets are not mistaken for partial amounts', () => {
  for (const [query, amount, currency] of [
    ['under 1,000 USD', 1000, 'USD'], ['EUR 1.000,50', 1000.5, 'EUR'],
    ['GBP 1,000.50', 1000.5, 'GBP'], ['1.000 EUR', 1000, 'EUR'],
    ['Antalya 150 doların altına 5 yıldızlı otel', 150, 'USD'],
    ['en fazla 12.500 TL', 12500, 'TRY'],
  ]) {
    const b = smartHotelCriteria(query).budget;
    assert.equal(b.amount, amount, query);
    assert.equal(b.currency, currency, query);
  }
  assert.equal(smartHotelCriteria('150 doların altına').budget.exclusive, true);
  assert.throws(() => smartHotelCriteria('USD 1,23,45'), /Invalid hotel budget/);
});
test('country-only five star searches use verified destination code; no unrelated countries leak', async () => {
  for (const [query, code] of [['İspanya’da 5 yıldızlı oteller', 'ES'], ['Thailand 5 star hotels', 'TH'], ['Fransa 5 yıldızlı otel', 'FR']]) {
    const c = smartHotelCriteria(query);
    const scope = await smartSearchScope({ aiSearch: c.prompt }, c, async () => ({ countryCode: code }));
    assert.deepEqual(scope, { countryCode: code });
    const data = { hotels: [{ ...hotels[0], country_code: code }, { ...hotels[1], stars: 5, country_code: 'US' }], data: result.data };
    assert.deepEqual((await verifySmartRates(data, c, { ...stay, ...scope }, catalog)).hotels.map(h => h.id), ['five']);
  }
});

test('hard-only filters use a selected city; genuine semantic preferences remain intact', async () => {
  const city = { countryCode: 'ES', cityName: 'Madrid', aiSearch: '5 star hotels' };
  assert.deepEqual(await smartSearchScope(city, smartHotelCriteria(city.aiSearch), assert.fail), { countryCode: 'ES', cityName: 'Madrid' });
  const query = 'romantic boutique 5 star hotel';
  assert.deepEqual(await smartSearchScope({ ...city, aiSearch: query }, smartHotelCriteria(query), assert.fail), { ...city, aiSearch: query });
});
