import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { prebookNuiteeRate } from '../src/services/nuiteeApi.js';

test('verified destinations use bounded regional catalogs, and exhausted rate batches stay searchable', async (t) => {
  const realFetch = globalThis.fetch;
  const oldKey = process.env.NUITEE_API_KEY;
  process.env.NUITEE_API_KEY = 'sand_fixture';
  let catalogQuery;
  let upstreamRatesCalls = 0;
  globalThis.fetch = async (input, options) => {
    const url = new URL(input);
    if (!['api.liteapi.travel', 'book.liteapi.travel'].includes(url.hostname)) return realFetch(input, options);
    if (url.pathname.endsWith('/data/hotels')) {
      catalogQuery = url.searchParams;
      return Response.json({ data: [{ id: 'hotel-fixture' }], total: 100 });
    }
    if (url.pathname.endsWith('/hotels/rates')) {
      upstreamRatesCalls += 1;
      const hotelId = JSON.parse(options.body).hotelIds[0];
      if (hotelId === 'upstream-outage') return Response.json({ error: { code: 4011 } }, { status: 500 });
      return Response.json({ error: { code: '2001', message: 'no availability found' } });
    }
    if (url.pathname.endsWith('/rates/prebook')) return Response.json({ error: { code: 2001 } }, { status: 409 });
    assert.fail(`unexpected upstream path ${url.pathname}`);
  };
  const server = createApp().listen(0);
  t.after(async () => {
    globalThis.fetch = realFetch;
    if (oldKey === undefined) delete process.env.NUITEE_API_KEY;
    else process.env.NUITEE_API_KEY = oldKey;
    await new Promise(resolve => server.close(resolve));
  });
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/api/hotels`;
  const expected = [
    ['zanzibar', 'Zanzibar', 'TZ', '-6.14', '39.34', '50000'],
    ['Zanzibar Adası', 'Zanzibar', 'TZ', '-6.14', '39.34', '50000'],
    ['Unguja', 'Zanzibar', 'TZ', '-6.14', '39.34', '50000'],
    ['Stone Town', 'Stone Town', 'TZ', '-6.162', '39.19', '2500'],
    ['Tenerife', 'Tenerife', 'ES', '28.29', '-16.62', '42000'],
    ['Majorca', 'Mallorca', 'ES', '39.62', '2.97', '50000'],
    ['Kapadokya', 'Cappadocia', 'TR', '38.65', '34.835', '28000'],
  ];
  for (const [query, destination, countryCode, latitude, longitude, radius] of expected) {
    const res = await realFetch(`${base}?${new URLSearchParams({ destination: query, hotelTypeIds: '204', offset: '20', limit: '20' })}`);
    assert.equal(res.status, 200);
    assert.deepEqual((await res.json()).location, { destination, hotelTypeIds: '204' });
    for (const [key, value] of Object.entries({ countryCode, latitude, longitude, radius, limit: '20', offset: '20', hotelTypeIds: '204' })) {
      assert.equal(catalogQuery.get(key), value, `${query}: ${key}`);
    }
    assert.equal(catalogQuery.has('destination'), false);
    assert.equal(catalogQuery.has('cityName'), false);
  }
  for (const cityName of ['Zanzibar City', 'Nungwi']) {
    const res = await realFetch(`${base}?${new URLSearchParams({ countryCode: 'TZ', cityName })}`);
    assert.equal(res.status, 200);
    assert.equal(catalogQuery.get('cityName'), cityName);
    assert.equal(catalogQuery.has('latitude'), false);
  }
  const rates = id => realFetch(`${base}/rates`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ hotelIds: [id], checkin: '2099-01-10', checkout: '2099-01-11', occupancies: [{ adults: 2 }] }),
  });
  const unavailable = await rates('no-rate');
  assert.equal(unavailable.status, 200);
  assert.deepEqual(await unavailable.json(), { data: [], hotels: [] });
  assert.equal(upstreamRatesCalls, 1, 'no futile retry for a sold-out batch');
  assert.equal((await rates('upstream-outage')).status, 502);
  await assert.rejects(prebookNuiteeRate({ offerId: 'fixture' }), { upstreamCode: 2001 });
});
