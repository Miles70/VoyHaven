import assert from 'node:assert/strict';
import test from 'node:test';
import { smartHotelCriteria, smartProviderFilters, verifySmartRates } from '../src/services/smartHotelCriteria.js';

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
