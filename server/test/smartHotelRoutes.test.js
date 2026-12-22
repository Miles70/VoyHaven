import assert from 'node:assert/strict';
import test from 'node:test';
import { once } from 'node:events';
import { createApp } from '../src/app.js';

test('actual hotel rates route sends hard filters and verifies provider offers in multiple countries', async () => {
  const realFetch = globalThis.fetch, oldKey = process.env.NUITEE_API_KEY;
  process.env.NUITEE_API_KEY = 'sand_smart_fixture';
  const sent = [];
  const cities = { TR: 'Antalya', ES: 'Barcelona', FR: 'Paris', TH: 'Bangkok', AE: 'Dubai' };
  const offer = (id, amount, boardType) => ({ offerId: id, offerRetailRate: { amount, currency: 'USD' },
    rates: [{ name: 'Room', boardType, boardName: boardType === 'AI' ? 'All Inclusive' : 'Room Only' }] });
  globalThis.fetch = async (input, options) => {
    const u = new URL(input);
    if (u.hostname === 'www.ecb.europa.eu') return new Response(`<Cube time="${new Date().toISOString().slice(0, 10)}"><Cube currency="USD" rate="1.2"/></Cube>`);
    if (u.hostname !== 'api.liteapi.travel') return realFetch(input, options);
    if (u.pathname.endsWith('/data/countries')) return Response.json({ data: Object.keys(cities).map(code => ({ code })) });
    if (u.pathname.endsWith('/data/hotels')) return Response.json({ data: [{ id: 'five', facilityIds: [104, 146] }, { id: 'four', facilityIds: [104] }] });
    if (u.pathname.endsWith('/hotels/rates')) {
      const request = JSON.parse(options.body);
      sent.push(request);
      const country = request.countryCode;
      const hotel = (id, stars, country_code = country) => ({ id, stars, country_code, city_name: cities[country], name: id, rating: id === 'four' ? 9.9 : 8 });
      return Response.json({
        hotels: [hotel('five', 5), hotel('four', 4), hotel('foreign', 5, 'US'), hotel('missing', undefined)],
        data: ['five', 'four', 'foreign', 'missing'].map(hotelId => ({ hotelId, roomTypes: [offer('cheap', 45, 'RO'), offer('all', 110, 'AI'), offer('expensive', 400, 'AI')] })),
      });
    }
    assert.fail(`Unexpected upstream request: ${u.pathname}`);
  };
  const server = createApp().listen(0);
  await once(server, 'listening');
  const endpoint = `http://127.0.0.1:${server.address().port}/api/hotels/rates`;
  async function search(body) {
    const response = await realFetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ checkin: '2027-06-10', checkout: '2027-06-12', currency: 'USD',
        occupancies: [{ adults: 2 }], ...body }) });
    assert.equal(response.status, 200, await response.clone().text());
    return response.json();
  }
  try {
    for (const [countryCode, cityName] of Object.entries(cities)) {
      for (const aiSearch of ['5 yıldızlı otel', '5 star hotels']) {
        const r = await search({ countryCode, cityName, aiSearch });
        assert.deepEqual(sent.at(-1).starRating, [5]);
        assert.equal(sent.at(-1).aiSearch, undefined);
        assert.equal(sent.at(-1).limit, 80);
        assert.deepEqual(r.hotels.map(h => h.id), ['five']);
      }
    }
    const r = await search({ naturalLanguage: true, aiSearch: 'İspanya’da 5 yıldızlı oteller her şey dahil en fazla 100 EUR' });
    assert.equal(sent.at(-1).countryCode, 'ES');
    assert.equal(sent.at(-1).aiSearch, undefined);
    assert.equal(sent.at(-1).limit, 80);
    assert.equal(sent.at(-1).currency, 'USD');
    assert.equal(sent.at(-1).boardType, 'AI');
    assert.equal(sent.at(-1).maxRatesPerHotel, 1);
    assert.deepEqual(r.hotels.map(h => h.id), ['five']);
    assert.equal(r.budgetReference.approximateAmount, 120);
    assert.deepEqual(r.data[0].roomTypes.map(o => o.offerId), ['all']);
    const pool = await search({ countryCode: 'TR', cityName: 'Antalya', aiSearch: 'pool beachfront' });
    assert.deepEqual(sent.at(-1).facilities, [146]);
    assert.deepEqual(pool.hotels.map(h => h.id), ['five']);
  } finally {
    globalThis.fetch = realFetch;
    if (oldKey === undefined) delete process.env.NUITEE_API_KEY; else process.env.NUITEE_API_KEY = oldKey;
    await new Promise(resolve => server.close(resolve));
  }
});
