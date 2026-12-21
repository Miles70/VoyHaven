import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { normalizeRateConditions, normalizeOfferConditions, publicPrebook, termChanges, normalizePrebookTerms } from '../src/services/hotelRateConditions.js';
import { cancellationStatus } from '../../shared/hotelCancellation.js';
import { createApp } from '../src/app.js';
import { TravelBooking } from '../src/models/TravelBooking.js';

// Shapes observed through Rotavoy's live Novotel rates/prebook on 2026-10-07.
// Synthetic prices and dates keep assertions independent of live availability.
const rate = () => ({ name: 'Superior Room, 1 King Bed', adultCount: 2, childCount: 0, maxOccupancy: 2,
  boardType: 'RO', boardName: 'Room Only', retailRate: { taxesAndFees: [{ included: false, description: 'Property service charge', amount: 34, currency: 'USD' }, { included: true, description: 'VAT', amount: 22, currency: 'USD' }] },
  cancellationPolicies: { refundableTag: 'RFN', cancelPolicyInfos: [{ cancelTime: '2027-11-04 18:00:00', amount: 184, currency: 'USD', type: 'amount', timezone: 'GMT' }], hotelRemarks: [] },
});
const prebook = () => ({ price: 369, currency: 'USD', roomTypes: [{ rates: [rate()] }], termsAndConditions: '', cancellationChanged: false, boardChanged: false });

test('refund tags, missing policies and price type never invent free cancellation', () => {
  assert.equal(cancellationStatus(normalizeRateConditions({ priceType: 'standard' })).kind, 'unknown');
  assert.equal(cancellationStatus(normalizeRateConditions({ cancellationPolicies: { refundableTag: 'NRFN' } })).kind, 'nonRefundable');
  assert.equal(cancellationStatus(normalizeRateConditions({ cancellationPolicies: { refundableTag: 'RFN', cancelPolicyInfos: [] } })).kind, 'refundable');
  const condition = normalizeRateConditions(rate());
  assert.deepEqual(cancellationStatus(condition, Date.parse('2027-11-04T17:59:59Z')), { kind: 'freeUntil', deadline: '2027-11-04T18:00:00Z' });
  assert.equal(cancellationStatus(condition, Date.parse('2027-11-04T18:00:00Z')).kind, 'penalty');
});
test('zero-amount stages restore free cancellation; unknown policy unit/time is conservative', () => {
  const r = rate(); r.cancellationPolicies.cancelPolicyInfos.unshift({ cancelTime: '2027-11-01 00:00:00', amount: 0, type: 'amount', currency: 'USD' });
  assert.equal(cancellationStatus(normalizeRateConditions(r), Date.parse('2027-11-02T00:00:00Z')).kind, 'freeUntil');
  r.cancellationPolicies.cancelPolicyInfos[1].timezone = 'Bangkok';
  assert.equal(cancellationStatus(normalizeRateConditions(r)).kind, 'refundable');
  r.cancellationPolicies.cancelPolicyInfos[1].timezone = 'GMT'; r.cancellationPolicies.cancelPolicyInfos[1].type = 'nights';
  assert.equal(cancellationStatus(normalizeRateConditions(r)).kind, 'refundable');
});
test('documented meal plans map, unfamiliar BB/code uses readable name or neutral fallback', () => {
  for (const [code, key] of Object.entries({ RO: 'roomOnly', BI: 'breakfast', HB: 'halfBoard', FB: 'fullBoard', AI: 'allInclusive' })) assert.equal(normalizeRateConditions({ boardType: code }).mealPlan, key);
  assert.equal(normalizeRateConditions({ boardType: 'BB' }).mealPlan, 'unknown');
  assert.equal(normalizeRateConditions({ boardType: 'NEW', boardName: 'A new meal plan' }).mealPlanName, 'A new meal plan');
});
test('separate charges retain exact amount/currency; empty or absent taxes never imply all-inclusive', () => {
  const r = rate(); assert.equal(normalizeRateConditions(r).taxesIncluded, false);
  assert.equal(normalizeRateConditions(r).taxesAndFees[0].amount, 34);
  r.retailRate.taxesAndFees[0].included = true; assert.equal(normalizeRateConditions(r).taxesIncluded, true);
  for (const taxesAndFees of [null, [], [{ description: 'Unknown', amount: null }]]) assert.equal(normalizeRateConditions({ retailRate: { taxesAndFees } }).taxesIncluded, null);
});
test('prebook identifies only actual material changes and exposes no commercial fields', () => {
  const source = prebook(); source.commission = 100; source.secretKey = 'secret'; source.supplier = 'internal'; source.roomTypes[0].rates[0].provider_net_price = 120;
  const before = normalizePrebookTerms(source);
  assert.deepEqual(termChanges(before, before), []);
  assert.deepEqual(termChanges(before, { ...before, total: 400 }), ['price']);
  for (const [change, mutate] of [['cancellation', r => { r.cancellationPolicies.refundableTag = 'NRFN'; }], ['meal', r => { r.boardType = 'AI'; }], ['charges', r => { r.retailRate.taxesAndFees[0].amount = 100; }], ['room', r => { r.name = 'Other room'; }]]) {
    const next = prebook(); mutate(next.roomTypes[0].rates[0]); assert.deepEqual(termChanges(before, normalizePrebookTerms(next)), [change]);
  }
  assert.deepEqual(termChanges(undefined, before, { cancellationChanged: true, boardChanged: true, priceDifferencePercent: 1 }), ['price', 'cancellation', 'meal']);
  const exposed = JSON.stringify(publicPrebook(source));
  for (const secret of ['secretKey', 'commission', 'supplier', 'provider_net_price', 'retailRate', 'rateId']) assert.ok(!exposed.includes(secret));
  assert.equal(normalizeRateConditions({ name: 'Long room name '.repeat(100) }).roomName, 'Long room name '.repeat(100).trim());
  assert.deepEqual(normalizeOfferConditions({}).rooms, []);
});
test('HTTP rates/prebook retain public conditions; ALL hotel checkout routes require current consent before payment record creation', async () => {
  const oldFetch = globalThis.fetch, oldCreate = TravelBooking.create;
  const env = { NUITEE_API_KEY: 'production_fixture_only', NUITEE_ENABLE_LIVE_BOOKING: 'true',
    VOYHAVEN_PAYMENT_WALLET: '0x1111111111111111111111111111111111111111' };
  const oldEnv = Object.fromEntries(Object.keys(env).map(key => [key, process.env[key]]));
  Object.assign(process.env, env);
  let total = 369;
  const created = [], providerRequests = [];
  TravelBooking.create = async booking => {
    created.push(booking);
    return { ...booking, kind: 'hotel', status: 'awaiting_payment', paymentStatus: 'unpaid' };
  };
  globalThis.fetch = async (input, options) => {
    const url = new URL(input);
    if (!url.hostname.endsWith('liteapi.travel')) throw new Error(`Unexpected network call: ${url.hostname}`);
    providerRequests.push({ path: url.pathname, ...JSON.parse(options.body) });
    if (url.pathname.endsWith('/rates')) return Response.json({ data: [{ hotelId: 'hotel', roomTypes: [{ offerId: 'offer', offerRetailRate: { amount: total, currency: 'USD' }, rates: [rate()], supplierId: 'private', commission: 99 }] }], hotels: [] });
    return Response.json({ data: { ...prebook(), price: total, prebookId: 'prebook', secretKey: 'secret', transactionId: 'tx' } });
  };
  const server = createApp().listen(0); await once(server, 'listening');
  const request = (path, body, testIp) => oldFetch(`http://localhost:${server.address().port}/api/hotels${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(testIp ? { 'X-Forwarded-For': testIp } : {}) }, body: JSON.stringify(body) });
  try {
    const response = await request('/rates', { hotelIds: ['hotel'], checkin: '2027-11-06', checkout: '2027-11-08', occupancies: [{ adults: 2 }] });
    assert.equal(response.status, 200); const offer = (await response.json()).data[0].roomTypes[0];
    assert.equal(offer.conditions.rooms[0].mealPlan, 'roomOnly'); assert.equal(offer.commission, undefined); assert.equal(offer.rates[0].rateId, undefined);
    const ai = { aiSearch: 'pool in Lisbon', naturalLanguage: true, checkin: '2027-11-06', checkout: '2027-11-08', occupancies: [{ adults: 2 }] };
    const direct = await request('/rates', ai);
    assert.equal(direct.status, 200);
    assert.equal((await direct.json()).smartSearch, true);
    assert.equal(providerRequests.at(-1).aiSearch, ai.aiSearch);
    assert.equal(providerRequests.at(-1).hotelIds, undefined);
    const area = await request('/rates', { ...ai, aiSearch: 'pool', searchDestination: 'Zanzibar' });
    assert.equal(area.status, 200);
    assert.equal(providerRequests.at(-1).radius, 50000);
    assert.equal(providerRequests.at(-1).placeId, undefined);
    assert.equal((await request('/rates', { ...ai, hotelIds: ['hotel'] })).status, 400);
    const initial = await (await request('/prebook', { offerId: 'offer', previousTerms: { total: 369, currency: 'USD', conditions: offer.conditions } })).json();
    assert.deepEqual(initial.data.changes, []); assert.ok(initial.data.revision);
    const holder = { firstName: 'Miles', lastName: 'Traveler', email: 'guest@example.com' };
    const stay = { hotelId: 'hotel', hotelName: 'Fixture', checkin: '2027-11-06', checkout: '2027-11-08', adults: 2 };
    const body = { offerId: 'offer', holder, guests: [{ ...holder, occupancyNumber: 1 }], acceptedRevision: initial.data.revision, stay };
    const paths = ['/card/session', '/crypto-checkout', '/checkout'];
    const invalidStays = [undefined, { checkin: stay.checkin }, { checkout: stay.checkout },
      { ...stay, checkout: '2027-02-30' }, { ...stay, checkout: '2027-11-08garbage' },
      { ...stay, checkout: ' 2027-11-08' }, { ...stay, checkout: '2027-11-05' }, { ...stay, checkout: stay.checkin }];
    const beforeInvalid = providerRequests.length;
    for (const path of paths) {
      for (const invalidStay of invalidStays) {
        const invalid = await request(path, { ...body, stay: invalidStay }, '192.0.2.10');
        assert.equal(invalid.status, 400, path);
        assert.match((await invalid.json()).message, /check-in and check-out/);
      }
    }
    assert.equal(providerRequests.length, beforeInvalid, 'invalid dates never call the provider or initialize payment');
    assert.equal(created.length, 0, 'invalid dates never create payment records');

    total = 400;
    for (const path of paths) {
      const changed = await request(path, body); assert.equal(changed.status, 409);
      const payload = await changed.json(); assert.equal(payload.code, 'HOTEL_TERMS_CHANGED'); assert.equal(payload.prebook.total, 400);
      assert.equal(payload.prebook.secretKey, undefined); assert.notEqual(payload.prebook.revision, initial.data.revision);
    }
    assert.equal(created.length, 0, 'valid dates do not bypass stale terms');
    for (const path of paths) {
      const expectedProviderCalls = providerRequests.length + 1;
      const valid = await request(path, { ...body, acceptedRevision: publicPrebook({ ...prebook(), price: total }).revision }, '192.0.2.11');
      assert.equal(valid.status, 201, `${path}: ${await valid.clone().text()}`);
      assert.equal(providerRequests.length, expectedProviderCalls);
      assert.deepEqual(providerRequests.at(-1), { path: '/v3.0/rates/prebook', offerId: 'offer', usePaymentSdk: path === '/card/session' });
      assert.deepEqual(created.at(-1).stay, stay);
      assert.equal(created.at(-1).total, total);
    }
    assert.equal(created.length, paths.length);
  } finally {
    await new Promise(resolve => server.close(resolve)); globalThis.fetch = oldFetch; TravelBooking.create = oldCreate;
    for (const [key, value] of Object.entries(oldEnv)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});

 test('newly supplied booking conditions require review even when previously absent', () => {
  const before = { total: 100, currency: 'USD', conditions: { rooms: [] } };
  assert.ok(termChanges(before, { ...before, bookingConditions: 'Additional mandatory tax' }).includes('conditions'));
  assert.ok(!termChanges({ ...before, bookingConditions: 'Known terms' }, { ...before, bookingConditions: '' }).includes('conditions'));
 });
