import assert from 'node:assert/strict';
import test from 'node:test';
import { rankShowcase, dailyCities, countryCode, FIRST_PAGE, MORE } from '../src/services/showcase.js';

const monday = Date.UTC(2026, 11, 21);
const day = 86400000;
const hotels = Array.from({ length: 120 }, (_, i) => ({
  hotelId: 'hotel-' + i, indexed: true, stars: 3 + i % 3,
  showcaseCountryCode: ['US', 'TR', 'ES', 'TH', 'BR'][i % 5],
  showcaseCity: ['Miami', 'Antalya', 'Barcelona', 'Phuket', 'Rio'][i % 5],
  rating: 8, main_photo: 'photo', videoUrl: i % 2 ? 'video' : '',
  offer: { suggestedSellingPrice: { amount: i + 30, currency: 'USD' } },
}));
const order = date => rankShowcase(hotels, date, 'phuket', { miami: 1, rio: .5 });
const anchors = rows => [rows[0], rows[10], rows[20]];

test('30 mixed stays, three weekly anchors, stable daily selection and distinct subsequent pages', () => {
  const rows = order(monday);
  assert.equal(FIRST_PAGE, 30);
  assert.equal(MORE, 12);
  assert.deepEqual(rows, order(monday + 600000));
  assert.deepEqual(anchors(rows), anchors(order(monday + day)));
  assert.notDeepEqual(rows.slice(0, FIRST_PAGE), order(monday + day).slice(0, FIRST_PAGE));
  assert.notDeepEqual(anchors(rows), anchors(order(monday + 7 * day)));
  assert.equal(new Set(rows.map(h => h.hotelId)).size, hotels.length);
  assert.ok(anchors(rows).every(h => h.stars === 5));
  assert.equal(new Set(rows.slice(0, FIRST_PAGE).map(h => h.stars)).size, 3);
  assert.equal(dailyCities(2, 'istanbul')[0][0], 'Istanbul');
  assert.equal(countryCode('bad', 'th'), 'TH');
  assert.equal(countryCode('ZZ'), '');
});

test('cheaper room ranks first for equivalent hotels with no extra metadata', () => {
  const rows = [310, 309].map((amount, id) => ({ hotelId: String(id), stars: 5, showcaseCity: 'Barcelona',
    showcaseCountryCode: 'ES', offer: { suggestedSellingPrice: { amount, currency: 'USD' } } }));
  assert.equal(rankShowcase(rows, monday)[0].hotelId, '1');
  assert.deepEqual(rankShowcase([], monday), []);
});
