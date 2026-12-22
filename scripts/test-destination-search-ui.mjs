import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { startSeoTestServer } from './seo-test-server.mjs';
import { markAnalyticsTest } from './analytics-test-context.mjs';

const destinations = [['Patong Beach', 'TH'], ['Dubai', 'AE'], ['Las Vegas', 'US'], ['Rio de Janeiro', 'BR'], ['Barcelona', 'ES'], ['Siem Reap', 'KH']];
const regionalDestinations = [['Zanzibar', 'TZ'], ['Tenerife', 'ES'], ['Mallorca', 'ES'], ['Cappadocia', 'TR'], ['Stone Town', 'TZ']];
const hotels = [...destinations, ...regionalDestinations].map(([city, country], i) => ({ id: `destination-${i}`, name: `${city} fixture hotel`, city, country, stars: 5, main_photo: '/brand/voyhaven-angel-v-v4.png' }));
const server = await startSeoTestServer();
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, args: ['--no-sandbox', '--disable-gpu', '--disable-software-rasterizer', '--no-zygote', '--single-process'] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, permissions: ["geolocation"], geolocation: { latitude: 36.9, longitude: 30.7 } });
  await markAnalyticsTest(context, { fixture: true });
  await context.route('**/*', route => new URL(route.request().url()).origin === server.base ? route.continue() : route.abort());
  const catalogCalls = [], rateCalls = [];
  const searchCalls = () => catalogCalls.filter(url => [...destinations, ...regionalDestinations].some(([city]) => (url.searchParams.get("cityName") || url.searchParams.get("destination")) === city));
  await context.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    let payload = { data: [], hotels: [] };
    if (url.pathname === '/api/hotels/showcase-index') payload = { hotels: hotels.slice(0, destinations.length).map(hotel => ({ hotelId: hotel.id, cityName: hotel.city, countryCode: hotel.country, mainPhoto: hotel.main_photo })) };
    if (url.pathname === '/api/hotels') {
      catalogCalls.push(url);
      const city = url.searchParams.get('cityName') || url.searchParams.get('destination');
      const hotel = hotels.find(hotel => hotel.city === city);
      const offset = Number(url.searchParams.get('offset'));
      // A resolved catalog scope is required for discovery links. Manual new text
      // uses destination resolution instead; a stale country must not survive it.
      const valid = hotel && (url.searchParams.get('countryCode') === hotel.country || url.searchParams.get('destination') === city);
      payload = { data: valid ? [{ ...hotel, id: `${hotel.id}-${offset}`, hotelTypeId: 204 }] : [], hotelIds: valid ? [`${hotel.id}-${offset}`] : [], total: valid ? 3 : 0, location: valid ? regionalDestinations.some(([name]) => name === city) ? { destination: city } : { countryCode: hotel.country, cityName: hotel.city } : {} };
    }
    if (url.pathname === '/api/hotels/rates') {
      const body = route.request().postDataJSON(); rateCalls.push(body);
      const aiHotel = hotels.find(hotel => hotel.city === body.aiSearch) || hotels[0];
      const ids = body.aiSearch ? [aiHotel.id] : body.hotelIds;
      const data = ids.flatMap(id => {
        const hotel = hotels.find(hotel => id === hotel.id || id.startsWith(`${hotel.id}-`));
        if (!hotel || /^destination-\d+-0$/.test(id)) return [];
        return [{ hotelId: id, roomTypes: [{ offerId: `offer-${id}`, suggestedSellingPrice: { amount: 99, currency: 'USD' }, rates: [] }] }];
      });
      payload = { smartSearch: Boolean(body.aiSearch), data, hotels: data.map(rate => ({ ...hotels.find(hotel => rate.hotelId === hotel.id || rate.hotelId.startsWith(`${hotel.id}-`)), id: rate.hotelId })) };
    }
    await route.fulfill({ json: payload });
  });
  const page = await context.newPage();
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  for (const [city, country] of destinations) {
    await page.goto(`${server.base}/?lang=tr`);
    const card = page.locator('.travelDestinationCard').filter({ hasText: city });
    await card.waitFor();
    const href = new URL(await card.getAttribute('href'), server.base);
    assert.equal(href.searchParams.get('countryCode'), country);
    await card.click();
    await page.waitForURL(url => url.pathname === '/hotels');
    await page.locator('.travelHotelResults .travelHotelCard').first().waitFor();
    assert.equal(searchCalls().at(-1).searchParams.get('cityName'), city);
    assert.equal(searchCalls().at(-1).searchParams.get('countryCode'), country);
    assert.equal(searchCalls().at(-1).searchParams.get('offset'), '1', 'skip an unavailable first page');
    assert.equal(await page.locator('.travelHotelResults .travelHotelCard').count(), 1);
  }
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${server.base}/hotels?cityName=Patong%20Beach&countryCode=TH&auto=1&lang=tr`);
    await page.locator('.travelHotelResults .travelHotelCard').first().waitFor();
    const dates = page.locator('.travelResultDestination input[type=date]');
    await dates.nth(1).fill('2099-06-03');
    await dates.nth(0).fill('2099-06-01');
    await page.locator('.travelResultDestination button').click();
    await page.locator('.travelHotelResults .travelHotelCard').first().waitFor();
    assert.equal(searchCalls().at(-1).searchParams.get('cityName'), 'Patong Beach');
    assert.equal(searchCalls().at(-1).searchParams.get('countryCode'), 'TH');
    assert.equal(rateCalls.at(-1).checkin, '2099-06-01');
    assert.equal(rateCalls.at(-1).checkout, '2099-06-03');
    await page.locator('.travelLoadMoreButton').click();
    await page.waitForFunction(() => globalThis.document.querySelectorAll('.travelHotelResults .travelHotelCard').length === 2);
    assert.equal(searchCalls().at(-1).searchParams.get('offset'), '2');
    assert.equal(searchCalls().at(-1).searchParams.get('countryCode'), 'TH');
    await page.locator('.travelResultDestination input[type=search]').fill('Barcelona');
    await page.locator('.travelResultDestination button').click();
    await page.locator('.travelHotelResults .travelHotelCard').first().waitFor();
    assert.equal(searchCalls().at(-1).searchParams.get('destination'), 'Barcelona');
    assert.equal(searchCalls().at(-1).searchParams.has('countryCode'), false);
    assert.equal(await page.evaluate(() => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth), true);
  }
  for (const [i, [city]] of regionalDestinations.entries()) {
    await page.setViewportSize({ width: i % 2 === 0 ? 390 : 1280, height: 900 });
    await page.goto(`${server.base}/?lang=tr`);
    const form = page.locator('.travelSearchCard');
    const ai = form.locator('#heroPreference');
    await ai.fill(city);
    await form.locator('button[type=submit]').click();
    await page.locator('.travelHotelResults .travelHotelCard').filter({ hasText: `${city} fixture hotel` }).first().waitFor();
    assert.equal(rateCalls.at(-1).aiSearch, city);
    assert.equal(rateCalls.at(-1).naturalLanguage, true);
    assert.equal(rateCalls.at(-1).searchDestination, undefined);

    // Manual catalog entry and pagination still live on the hotels page.
    await page.goto(`${server.base}/hotels?lang=tr`);
    await form.locator('input[type=text]').fill(city);
    await form.locator('button[type=submit]').click();
    await page.locator('.travelHotelResults .travelHotelCard').filter({ hasText: `${city} fixture hotel` }).first().waitFor();
    assert.equal(searchCalls().at(-1).searchParams.get('destination'), city);
    assert.equal(searchCalls().at(-1).searchParams.get('offset'), '1');
    await page.locator('.travelLoadMoreButton').click();
    await page.waitForFunction(() => globalThis.document.querySelectorAll('.travelHotelResults .travelHotelCard').length === 2);
    assert.equal(searchCalls().at(-1).searchParams.get('destination'), city);
    assert.equal(searchCalls().at(-1).searchParams.get('offset'), '2');
  }
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${server.base}/?lang=tr`);
    const form = page.locator('.travelSearchCard');
    const ai = form.locator('#heroPreference');
    const type = form.locator('[aria-labelledby="travel-accommodation-label"]');
    const cards = page.locator('.travelHotelResults .travelHotelCard');
    const submit = async button => {
      const response = page.waitForResponse(r => r.url().endsWith('/api/hotels/rates') && Boolean(r.request().postDataJSON()?.aiSearch));
      await button.click();
      const body = (await response).request().postDataJSON();
      await cards.first().waitFor();
      return body;
    };
    await ai.fill('havuz');
    await form.locator('.travelNearbyControls select').selectOption('25000');
    const nearby = await submit(form.locator('.travelNearbyButton'));
    assert.equal(nearby.latitude, 36.9);
    const dates = form.locator('input[type=date]');
    await dates.nth(1).fill('2099-06-04');
    await dates.nth(0).fill('2099-06-02');
    await form.locator('select').last().selectOption('4');
    const repeated = await submit(form.locator('button[type=submit]'));
    assert.deepEqual([repeated.latitude, repeated.longitude, repeated.radius], [36.9, 30.7, 25000]);
    assert.equal(repeated.checkin, '2099-06-02');
    assert.equal(repeated.occupancies[0].adults, 4);

    await ai.fill('a'.repeat(180));
    await type.selectOption('219');
    const suffix = ', ' + await type.locator('option:checked').innerText();
    const limit = 180 - suffix.length;
    assert.equal(await ai.getAttribute('maxlength'), String(limit));
    assert.equal(await ai.inputValue(), 'a'.repeat(180));
    assert.ok((await form.locator('#heroPreferenceLimit').innerText()).includes(String(limit)));
    const before = rateCalls.filter(body => body.aiSearch).length;
    for (const button of ['.travelNearbyButton', '.heroPreference button', 'button[type=submit]']) {
      await form.locator(button).click();
      assert.equal(await cards.count(), 1);
    }
    assert.equal(rateCalls.filter(body => body.aiSearch).length, before);
    await ai.fill('b'.repeat(limit));
    const fresh = await submit(form.locator('.heroPreference button'));
    assert.equal(fresh.aiSearch, 'b'.repeat(limit) + suffix);
    assert.equal(fresh.latitude, undefined);
    assert.equal(fresh.naturalLanguage, true);
    await type.selectOption('');
    assert.equal(await ai.getAttribute('maxlength'), '180');
    console.log('PASS: nearby AI resubmission and translated type length limit', width);
  }
  assert.deepEqual(errors, []);
  console.log('PASS: six discovery destinations, five typed regions, exact country/city, mobile + desktop date changes, unavailable-page skipping, load more, switching country, no runtime errors.');
} finally { await browser?.close(); await server.close(); }
