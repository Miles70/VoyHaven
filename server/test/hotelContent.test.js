import { addedLanguages } from "../../shared/languages.js";
import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { normalizeHotelReviews, mappedHotelRoom, groupHotelOffers } from '../../shared/hotelContent.js';

test('review content preserves low scores and criticism, omits invalid dates and internal fields', () => {
  const rows = normalizeHotelReviews({ data: [{ source: 'Nuitee', name: '<b>Guest</b>', averageScore: 0, date: '2026-02-30', cons: '<p>Noisy room</p>', privateData: 'secret' }, { source: 'Nuitee', averageScore: 99, pros: 'Nice view' }] });
  assert.equal(rows[0].score, 0); assert.equal(rows[0].cons, 'Noisy room'); assert.equal(rows[0].date, '');
  assert.equal(rows[1].score, null); assert.ok(!JSON.stringify(rows).includes('secret'));
});

test('room mapping requires an exact provider ID rather than similar room names', () => {
  const rooms = [{ id: 42, roomName: 'Suite' }, { id: 43, roomName: 'Suite' }];
  assert.equal(mappedHotelRoom({ mappedRoomId: '42' }, rooms), rooms[0]);
  assert.equal(mappedHotelRoom({ name: 'Suite' }, rooms), null);
  assert.equal(mappedHotelRoom({ mappedRoomId: 99 }, rooms), null);
});

test('only identical mapped single rooms with the same supplier name share a group', () => {
  const offer = (offerId, mappedRoomId, name) => ({ offerId, rates: [{ mappedRoomId, name }] });
  const items = [offer('a', 1, 'King Marina'), offer('b', '1', 'King Marina'), offer('c', 2, 'King Marina'),
    offer('d', 1, 'Twin Marina'), offer('e', 1, 'King Sea'), offer('f', null, 'King Marina')];
  assert.deepEqual(groupHotelOffers(items, [{ id: 1 }, { id: 2 }]), [[items[0], items[1]], ...items.slice(2).map(item => [item])]);
  assert.deepEqual(normalizeHotelReviews({ data: [{ source: 'Tripadvisor', pros: 'Private' }, { pros: 'Unattributed' }] }), []);
});

test('review API bounds results, separates language caches and validates IDs; important information uses source text', async () => {
  const realFetch = globalThis.fetch, previousKey = process.env.NUITEE_API_KEY;
  process.env.NUITEE_API_KEY = 'sand_test';
  const calls = [];
  globalThis.fetch = async (input, options) => {
    const url = new URL(input);
    if (url.hostname !== 'api.liteapi.travel') return realFetch(input, options);
    calls.push(url);
    if (url.searchParams.get('hotelId') === 'mixed-sources') {
      return Response.json({ data: Array.from({ length: 7 }, (_, index) => ({ source: index === 0 ? 'Tripadvisor' : 'Nuitee', pros: 'Review' })) });
    }
    if (url.searchParams.get('hotelId') === 'empty-translated') {
      return Response.json({ data: url.searchParams.has('language') ? [] : [{ source: 'Nuitee', language: 'en', pros: 'Provider review' }] });
    }
    if (url.pathname.endsWith('/reviews')) return Response.json({ data: Array.from({ length: 7 }, (_, index) => ({ source: 'Nuitee', name: 'Guest', pros: `Review ${index}`, averageScore: index, date: '2026-10-12' })) });
    if (url.pathname.endsWith('/hotel')) return Response.json({ data: { hotelImportantInformation: '<p>Photo ID is required at check-in.</p>' } });
    throw new Error(`Unexpected path ${url.pathname}`);
  };
  const server = createApp().listen(0); await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/api/hotels/lp-content-test`;
  try {
    const first = await realFetch(`${base}/reviews?language=tr`); assert.equal(first.status, 200);
    const body = await first.json(); assert.equal(body.reviews.length, 6); assert.equal(body.nextOffset, 6);
    assert.equal(calls[0].searchParams.get('language'), 'tr'); assert.equal(calls[0].searchParams.get('limit'), '7');
    await realFetch(`${base}/reviews?language=tr`); assert.equal(calls.length, 1);
    await realFetch(`${base}/reviews?language=de`); assert.equal(calls.length, 2);
    await realFetch(`${base}/reviews?language=tr&offset=6`); assert.equal(calls.at(-1).searchParams.get('offset'), '6');
    for (const language of addedLanguages) {
      const before = calls.length;
      const response = await realFetch(`${base}/reviews?language=${language}`);
      assert.equal(response.status, 200, language);
      assert.equal((await response.json()).language, language);
      assert.equal(calls.at(-1).searchParams.get('language'), language);
      assert.equal(calls.length, before + 1, `${language} uses its own cache`);
      await realFetch(`${base}/reviews?language=${language}`);
      assert.equal(calls.length, before + 1, `${language} reuses its cache`);
    }
    const mixed = await (await realFetch(base.replace('lp-content-test', 'mixed-sources') + '/reviews?language=tr')).json();
    assert.equal(mixed.reviews.length, 5);
    assert.equal(mixed.nextOffset, 6);
    const fallback = await (await realFetch(base.replace('lp-content-test', 'empty-translated') + '/reviews?language=tr')).json();
    assert.equal(fallback.mode, 'default');
    assert.equal(fallback.reviews[0].pros, 'Provider review');
    assert.equal((await realFetch(`${base}/reviews?language=xx`)).status, 400);
    const info = await (await realFetch(`${base}/information?language=en`)).json(); assert.equal(info.information, 'Photo ID is required at check-in.');
  } finally { await new Promise(resolve => server.close(resolve)); globalThis.fetch = realFetch; if (previousKey === undefined) delete process.env.NUITEE_API_KEY; else process.env.NUITEE_API_KEY = previousKey; }
});
