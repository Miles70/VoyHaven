import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { markAnalyticsTest } from './analytics-test-context.mjs';
import { startSeoTestServer } from './seo-test-server.mjs';

const server = await startSeoTestServer();
const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE_PATH
  ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {});
try {
  const context = await browser.newContext();
  await markAnalyticsTest(context, { fixture: true });
  const hotels = ['Alpha', 'Bravo'].map((name, index) => ({
    id: 'lp' + index, hotelId: 'lp' + index, name, stars: 5, cityName: 'Barcelona', countryCode: 'ES',
  }));
  let mode = 'empty';
  let releaseRates;
  let requestStarted;
  function holdRates() {
    const started = new Promise(resolve => { requestStarted = resolve; });
    const gate = new Promise(resolve => { releaseRates = resolve; });
    return { started, gate };
  }
  let pending = holdRates();
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== server.base) return route.abort();
    if (!url.pathname.startsWith('/api/')) return route.continue();
    if (url.pathname.endsWith('/showcase-index')) return route.fulfill({ json: { hotels } });
    if (url.pathname.endsWith('/rates')) {
      const responseMode = mode;
      requestStarted();
      await pending.gate;
      if (responseMode === 'error') return route.fulfill({ status: 503, json: { error: 'Unavailable' } });
      const data = responseMode === 'live' ? hotels.map((hotel, i) => ({
        hotelId: hotel.id, roomTypes: [{ offerId: 'rate' + i, suggestedSellingPrice: { amount: 310 - i, currency: 'USD' }, rates: [{ name: 'Twin' }] }],
      })) : [];
      return route.fulfill({ json: { hotels, data } });
    }
    return route.fulfill({ json: { hotelIds: [], total: 0 } });
  });
  const page = await context.newPage();
  await page.goto(server.base + '/?checkin=2099-06-01&checkout=2099-06-02');
  const grid = page.locator('.travelShowcaseGrid');
  const names = grid.locator('h3');
  const quote = grid.locator('.travelHotelPrice');
  const checkout = page.locator('input[type=date]').nth(1);
  for (const [index, state] of ['empty', 'live', 'error', 'empty'].entries()) {
    const date = '2099-06-0' + (2 + index);
    if (index) {
      mode = state;
      pending = holdRates();
      await checkout.fill(date);
    }
    await pending.started;
    await grid.locator('.travelQuotePending').first().waitFor();
    assert.equal(await quote.count(), 0);
    releaseRates();
    await grid.locator('.travelQuotePending').first().waitFor({ state: 'hidden' });
    assert.deepEqual(await names.allTextContents(), state === 'live' ? ['Bravo', 'Alpha'] : ['Alpha', 'Bravo']);
    assert.equal(await quote.count(), state === 'live' ? 2 : 0);
    assert.equal(await page.locator('.travelShowcaseStatus').count(), 0);
    assert.equal(await page.locator('.travelShowcaseMessage').count(), state === 'error' ? 1 : 0);
    assert.ok((await grid.locator('h3 a').first().getAttribute('href')).includes('checkout=' + date));
  }
  console.log('Homepage showcase passed for 200 empty, live prices, 503 and date changes.');
} finally {
  await browser.close();
  await server.close();
}
