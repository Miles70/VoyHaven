import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { startSeoTestServer } from './seo-test-server.mjs';
import { markAnalyticsTest } from './analytics-test-context.mjs';
import copy from '../src/i18n/accommodationTranslations.js';
import { supportedLanguages } from '../shared/languages.js';
const server=await startSeoTestServer();let browser;
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--disable-gpu','--disable-software-rasterizer','--no-zygote','--single-process']});
  const context=await browser.newContext({viewport:{width:390,height:844}});
  await markAnalyticsTest(context,{fixture:true});
  await context.addInitScript(()=>Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition(success){success({coords:{latitude:36.9,longitude:30.7}});}}}));
  await context.route('**/*',r=>new URL(r.request().url()).origin===server.base?r.continue():r.abort());
  let singleDeal=false, extraDeals=false;
  const calls=[];const rateCalls=[];const types=new Map();
  await context.route('**/api/**',async r=>{
    const url=new URL(r.request().url());let payload={data:[],hotels:[]};
    if(singleDeal && url.pathname==='/api/hotels/lp77b4b') {
      return r.fulfill({json:{data:{hotelImages:[{urlHd:'https://fixture.test/second.jpg'}]}}});
    }
    if(url.pathname==='/api/hotels'&&(url.searchParams.has('destination')||url.searchParams.has('latitude'))){
      calls.push(url);
      if (url.searchParams.get('destination') === 'Emptyville') { await r.fulfill({json:{hotelIds:'',total:0,data:[]}}); return; }
      const type=Number(url.searchParams.get('hotelTypeIds'))||204;
      const prefix=url.searchParams.get('destination') === 'Bangkok' ? 'bangkok-' : '';
      const ids=[0,1,2].map(i=>`${prefix}${type}-${url.searchParams.get('offset')||0}-${i}`);
      ids.forEach(id=>types.set(id,type));
      payload={hotelIds:ids,total:6,data:ids.map(id=>({id,hotelTypeId:type})),location:{...(url.searchParams.get('destination')==='Lisbon'?{cityName:'Lisbon',countryCode:'PT'}:{}),...(url.searchParams.has('latitude')?{latitude:36.9,longitude:30.7,radius:10000}:{}),hotelTypeIds:url.searchParams.get('hotelTypeIds')||undefined}};
    } else if(url.pathname==='/api/hotels/rates') {
      const body=r.request().postDataJSON();
      if (body.aiSearch) {
        if (body.aiSearch === 'offline') return r.fulfill({status:503,json:{}});
        const hit = ((body.aiSearch === 'pool' && ((body.cityName === 'Lisbon' && body.countryCode === 'PT') ||
          (body.naturalLanguage && body.searchDestination==='Lisbon'))) ||
          (body.aiSearch==='Lisbon pool' && body.naturalLanguage && !body.searchDestination)) &&
          !body.hotelIds && body.occupancies[0].adults === 2 && body.checkin && body.checkout;
        return r.fulfill({json:{smartSearch:true, hotels:[{id:'smart',name:'Pool Hotel'}],
          data:hit?[{hotelId:'smart',roomTypes:[{offerId:'pool-rate',suggestedSellingPrice:{amount:99,currency:'USD'}}]}]:[]}});
      }
      if (body.hotelIds[0]==='lp397a8') {
        const ids=extraDeals ? body.hotelIds.slice(0,4) : [];
        return r.fulfill({json:{
          hotels:ids.map(id=>({id,name:'Independent '+id,city_name:'Lisbon',country_code:'pt',main_photo:'/fixture.jpg'})),
          data:ids.map(id=>({hotelId:id,roomTypes:[{offerId:'deal-'+id,suggestedSellingPrice:{amount:75,currency:'USD'},promotion:{percent:25,original:100},rates:[]}]}))
        }});
      }
      if (body.hotelIds[0]?.startsWith('lp')) {
        const ids=body.hotelIds.slice(0,singleDeal ? 1 : 5);
        return r.fulfill({json:{
          hotels:ids.map(id=>({id,name:'Special '+id,stars:4,main_photo:'/fixture.jpg'})),
          data:ids.map((id,i)=>({hotelId:id,roomTypes:[{offerId:'special-'+id,
            suggestedSellingPrice:{amount:80+i,currency:'USD'},
            promotion:{percent:20-i,original:100},rates:[]}]}))
        }});
      }
      rateCalls.push(body);
      const hostelPrices = body.occupancies[0].adults === 1 ? [27.32, 31, 36] : [48.44, 51, 56];
      payload={data:body.hotelIds.map((id,i)=>({hotelId:id,roomTypes:[{offerId:`offer-${id}`,...(i===0?{promotion:{original:125,percent:20}}:{}),suggestedSellingPrice:{amount:(id.startsWith('bangkok-203-') ? hostelPrices : [100,9,35])[i],currency:'USD'},rates:[]}]})),hotels:body.hotelIds.map(id=>({id,name:`Fixture ${id}`,stars:4,rating:8.5}))};
    }
    await r.fulfill({json:payload});
  });
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const lang of supportedLanguages){
    await page.goto(`${server.base}/?lang=${lang}`);
    const field=page.getByLabel(copy[lang].label,{exact:true});await page.locator('.travelSearchCard').waitFor({timeout:5000}).catch(async error=>{console.log({errors,body:(await page.locator('body').innerText()).slice(0,1000),url:page.url()});throw error;});
    await field.waitFor();
    assert.equal(await field.locator('option').count(),16);
    assert.equal(await page.locator('.travelStayCategories button').count(),8);
    assert.equal(await page.locator('.travelStayCategories button[aria-pressed="true"]').count(),1);
    assert.equal(await field.locator('option[value="219"]').textContent(),copy[lang].types[219]);
    assert.equal(await page.evaluate(()=>globalThis.document.documentElement.scrollWidth<=globalThis.innerWidth),true,`${lang} mobile overflow`);
  }
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    await page.goto(`${server.base}/?lang=tr`);
    const field=page.getByLabel(copy.tr.label,{exact:true});
    const destination=page.locator('.travelSearchCard input[type=text]');
    assert.equal(await destination.count(),0);
    const savedCheckout=await page.locator('.travelSearchCard input[type=date]').nth(1).inputValue();
    await page.locator('.travelSearchCard input[type=date]').nth(1).fill('');

    await page.locator('.travelStayCategories').getByRole('button',{name:copy.tr.types[219],exact:true}).click();
    await page.locator('.travelResultDestination input[type=search]').waitFor();
    assert.equal(new URL(page.url()).pathname,'/');
    assert.equal(await destination.count(),0);
    assert.equal(await page.locator('.travelHotelResults .travelHotelCard').count(),0);
    const initialSort=page.locator('.travelFilterSort select');
    const toggle = page.locator('.travelFilterToggle');
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    await initialSort.selectOption('priceAsc');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    await page.locator('.travelFilterFields input[type=number]').fill('50');
    await page.locator('.travelFilterFields input[type=search]').fill('Fixture');
    await page.locator('.travelFilterFields select').nth(0).selectOption('4');
    await page.locator('.travelFilterFields select').nth(1).selectOption('8');
    assert.equal(await toggle.locator('span').innerText(), '4');
    await toggle.click();
    assert.equal(await page.locator('.travelFilterFields').isVisible(), false);
    assert.equal(await initialSort.isVisible(), true);
    assert.equal(await page.locator('.travelResultDestination input[type=date]').count(),2);
    assert.equal(await page.locator('.travelResultDestination input[type=date]').nth(1).inputValue(),'');
    await page.locator('.travelResultDestination input[type=date]').nth(1).fill(savedCheckout);
    await page.locator('.travelResultDestination input[type=search]').fill('Antalya');
    await page.locator('.travelResultDestination input[type=search]').press('Enter');
    await page.locator('.travelHotelResults .travelHotelCard').first().waitFor();
    assert.equal(await field.inputValue(),'219');
    assert.equal(new URL(page.url()).pathname,'/');
    assert.equal(calls.at(-1).searchParams.get('hotelTypeIds'),'219');
    await page.waitForFunction(() => { const top=globalThis.document.querySelector('.travelHotelResults').getBoundingClientRect().top; return top >= 0 && top < 250; });
    assert.equal(await page.locator('.travelHotelResults .travelHotelCard').count(),2);
    await toggle.click();
    assert.equal(await page.locator('.travelFilterFields input[type=number]').inputValue(),'50');
    assert.equal(await page.locator('.travelFilterFields input[type=search]').inputValue(),'Fixture');
    assert.equal(await page.locator('.travelFilterFields select').nth(0).inputValue(),'4');
    assert.equal(await page.locator('.travelFilterFields select').nth(1).inputValue(),'8');
    await page.locator('.travelFilterFields input[type=number]').fill('');
    await page.locator('.travelFilterFields input[type=search]').fill('');
    await page.locator('.travelFilterFields select').nth(0).selectOption('');
    await page.locator('.travelFilterFields select').nth(1).selectOption('');
    assert.deepEqual(await page.locator('.travelAccommodationBadge').allTextContents(),Array(3).fill(copy.tr.types[219]));
    const sort=page.locator('.travelFilterSort select');
    assert.equal(await sort.inputValue(),'priceAsc');
    assert.match(await page.locator('.travelHotelResults .travelHotelPrice strong').first().innerText(),/9/);
    const formSort=page.locator('.travelSearchCard select').filter({has:page.locator('option[value="priceAsc"]')});
    const callsBeforeSorting=calls.length;
    await formSort.selectOption('priceDesc');
    assert.equal(await sort.inputValue(),'priceDesc');
    assert.match(await page.locator('.travelHotelResults .travelHotelPrice strong').first().innerText(),/100/);
    await formSort.selectOption('priceAsc');
    assert.equal(await sort.inputValue(),'priceAsc');
    assert.match(await page.locator('.travelHotelResults .travelHotelPrice strong').first().innerText(),/9/);
    assert.equal(calls.length,callsBeforeSorting,'Sorting loaded results must not issue a new search');
    await sort.selectOption('priceDesc');
    assert.equal(await formSort.inputValue(),'priceDesc');
    assert.match(await page.locator('.travelHotelResults .travelHotelPrice strong').first().innerText(),/100/);
    await sort.selectOption('priceAsc');
    assert.match(await page.locator('.travelHotelResults .travelHotelPrice strong').first().innerText(),/9/);
    const cityField=page.locator('.travelResultDestination input[type=search]');
    await cityField.fill('Barcelona');
    await cityField.press('Enter');
    await page.locator('.travelHotelResults .travelHotelCard').first().waitFor();
    assert.equal(calls.at(-1).searchParams.get('destination'),'Barcelona');
    assert.equal(calls.at(-1).searchParams.get('hotelTypeIds'),'219');
    assert.equal(await formSort.inputValue(),'priceAsc');
    assert.equal(await sort.inputValue(),'priceAsc');
    assert.match(await page.locator('.travelHotelResults .travelHotelPrice strong').first().innerText(),/9/);
    await cityField.fill('Paris');
    await page.locator('.travelResultDestination button').click();
    await page.locator('.travelHotelResults .travelHotelCard').first().waitFor();
    assert.equal(calls.at(-1).searchParams.get('destination'),'Paris');
    assert.equal(calls.at(-1).searchParams.get('hotelTypeIds'),'219');
    await page.locator('.travelHotelResults .travelLoadMoreButton').click();
    await page.waitForFunction(()=>globalThis.document.querySelectorAll('.travelHotelResults .travelHotelCard').length===6);
    assert.equal(calls.at(-1).searchParams.get('hotelTypeIds'),'219');
    assert.equal(calls.at(-1).searchParams.get('offset'),'3');
    assert.deepEqual(await page.locator('.travelAccommodationBadge').allTextContents(),Array(6).fill(copy.tr.types[219]));
    await field.selectOption('201');
    await page.locator('.travelNearbyButton').click();
    await page.waitForFunction(()=>globalThis.document.querySelector('.travelAccommodationBadge')?.textContent==='Daire');
    assert.equal(calls.at(-1).searchParams.get('hotelTypeIds'),'201');
    assert.equal(calls.at(-1).searchParams.get('latitude'),'36.9');
    assert.deepEqual(await page.locator('.travelAccommodationBadge').allTextContents(),Array(3).fill(copy.tr.types[201]));
    const nearbyRatesCount = rateCalls.length;
    const nearbyGuests = page.locator('.travelResultDestination select');
    const nearbyDestination = page.locator('.travelResultDestination input[type=search]');
    assert.equal(await nearbyDestination.inputValue(), '', 'Nearby results must not show the previously typed city');
    assert.equal(await nearbyDestination.getAttribute('required'), null);
    await nearbyGuests.selectOption('1');
    await page.locator('.travelResultDestination button').click();
    await page.locator('.travelHotelResults .travelHotelCard').first().waitFor();
    assert.equal(calls.at(-1).searchParams.get('latitude'),'36.9');
    assert.equal(calls.at(-1).searchParams.get('longitude'),'30.7');
    assert.equal(calls.at(-1).searchParams.get('radius'),'10000');
    assert.equal(calls.at(-1).searchParams.has('destination'),false);
    assert.ok(rateCalls.slice(nearbyRatesCount).some(body => body.hotelIds.some(id => id.startsWith('201-')) && body.occupancies[0].adults === 1));
    const nearbyHref = await page.locator('.travelHotelResults .travelHotelMedia').first().getAttribute('href');
    assert.equal(new URL(nearbyHref, server.base).searchParams.get('adults'), '1');
    await nearbyGuests.selectOption('2');
    await nearbyDestination.fill('Paris');
    await nearbyDestination.press('Enter');
    await page.locator('.travelHotelResults .travelHotelCard').first().waitFor();
    assert.equal(calls.at(-1).searchParams.get('destination'),'Paris');
    assert.equal(calls.at(-1).searchParams.has('latitude'),false);
    await page.locator('.travelFilterActions button').click();
    assert.equal(await sort.inputValue(),'recommended');
    assert.equal(await formSort.inputValue(),'recommended');
    assert.equal(await field.inputValue(),'201');
    // Every visible category uses the same isolated search and price controls.
    for (const type of ['', '204', '219', '201', '203', '216', '213', '206']) {
      await page.locator('.travelStayCategories').getByRole('button',{name:type ? copy.tr.types[type] : copy.tr.all,exact:true}).click();
      assert.equal(await field.inputValue(),type);
      await page.waitForFunction(expected => globalThis.document.querySelector('.travelAccommodationBadge')?.textContent === expected, copy.tr.types[type || '204']);
      assert.equal(calls.at(-1).searchParams.get('hotelTypeIds'),type || null);
      await sort.selectOption('priceDesc');
      assert.match(await page.locator('.travelHotelResults .travelHotelPrice strong').first().innerText(),/100/);
      await sort.selectOption('priceAsc');
      assert.match(await page.locator('.travelHotelResults .travelHotelPrice strong').first().innerText(),/9/);
    }
    await cityField.fill('Emptyville');
    await cityField.press('Enter');
    await page.locator('.travelFilterEmpty').waitFor();
    assert.match(await page.locator('.travelFilterEmpty').innerText(),/müsait yer bulunamadı/);
    assert.equal(await page.locator('.travelHotelResults .travelHotelCard').count(),0);
    assert.equal(await cityField.isVisible(),true);
    await cityField.fill('Paris');
    await cityField.press('Enter');
    await page.locator('.travelHotelResults .travelHotelCard').first().waitFor();
    await page.goto(`${server.base}/hotels?cityName=Bangkok&hotelTypeIds=203&auto=1&lang=tr`);
    const results = page.locator('.travelHotelResults');
    const guests = results.locator('.travelResultDestination select');
    const resultPrices = results.locator('.travelHotelPrice strong');
    await resultPrices.first().waitFor();
    assert.equal(await guests.inputValue(), '2', 'Hostel searches must not override the default');
    assert.match(await resultPrices.first().innerText(), /48,44/);
    await guests.selectOption('1');
    await results.locator('.travelResultDestination button').click();
    await resultPrices.first().waitFor();
    assert.match(await resultPrices.first().innerText(), /27,32/);
    assert.equal(await guests.inputValue(), '1');
    assert.equal(calls.at(-1).searchParams.get('hotelTypeIds'), '203');
    assert.deepEqual(rateCalls.filter(body => body.hotelIds.some(id => id.startsWith('bangkok-'))).at(-1).occupancies, [{ adults: 1 }]);
    const detailHref = await results.locator('.travelHotelMedia').first().getAttribute('href');
    assert.equal(new URL(detailHref, server.base).searchParams.get('adults'), '1');
    await results.locator('.travelLoadMoreButton').click();
    await page.waitForFunction(() => globalThis.document.querySelectorAll('.travelHotelResults .travelHotelCard').length === 6);
    assert.deepEqual(rateCalls.filter(body => body.hotelIds.some(id => id.startsWith('bangkok-'))).at(-1).occupancies, [{ adults: 1 }]);
    assert.equal(await page.evaluate(() => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth), true);
    await page.screenshot({path:`/tmp/voyhaven-accommodation-${width}.png`,fullPage:true});
    assert.equal(await page.locator('.smartStay').count(),0);
    await page.goto(`${server.base}/hotels?cityName=Lisbon&auto=1&lang=en`);
    const smart = page.locator('.smartStay input');
    await smart.waitFor({timeout:5000});
    for (const q of ['offline','empty','pool']) {
      await smart.fill(q);
      await smart.press('Enter');
      if(q==='pool') {
        await results.getByText('Pool Hotel',{exact:true}).first().waitFor({timeout:5000});
        assert.equal(await results.locator('.travelHotelCard').count(),1);
        assert.equal(await results.locator('.travelLoadMoreButton').count(),0);
        await results.getByRole('button',{name:'All results',exact:true}).click();
      } else {
        await page.locator('.smartStay span').filter({hasText:q==='offline'?/unavailable/:/No matches/}).waitFor({timeout:5000});
        // An explicit AI filter with an error or no matching offers must not show
        // unfiltered catalog cards as if their criteria were verified.
        assert.equal(await results.locator('.travelHotelCard').count(),0);
        assert.equal(await results.locator('.travelLoadMoreButton').count(),0);
        await results.getByRole('button',{name:'All results',exact:true}).click();
      }
      await page.waitForFunction(() => globalThis.document.querySelectorAll('.travelHotelResults .travelHotelCard').length === 3);
      assert.equal(await results.locator('.travelHotelCard').count(),3);
      assert.equal(await results.locator('.travelLoadMoreButton').count(),1);
      assert.equal(await page.evaluate(()=>globalThis.document.documentElement.scrollWidth<=globalThis.innerWidth),true);
    }
    await results.locator('.travelFilterToggle').click();
    await results.locator('.vhDealOnly input').check();
    assert.equal(await results.locator('.travelHotelCard').count(),1);
    assert.equal(await results.locator('.vhSavings b').innerText(),'−20%');
    await results.locator('.travelFilterActions button').click();
    assert.equal(await results.locator('.travelHotelCard').count(),3);
    await page.goto(`${server.base}/?lang=tr`);
    await page.emulateMedia({reducedMotion:width === 390 ? 'reduce' : 'no-preference'});
    const rail=page.locator('.vhDealTrack');
    await rail.waitFor({timeout:8000});
    await rail.scrollIntoViewIfNeeded();
    await page.mouse.move(1,1);
    assert.equal(await rail.locator('a').count(),5);
    assert.equal(await rail.locator('b').first().innerText(),'−20%');
    assert.equal(await page.locator('.travelShowcaseGrid .travelHotelCard').count(),5);
    assert.equal(await page.locator('.vhDeals button').count(),0);
    const featured = rail.locator('[data-position="0"]');
    const initial = await featured.getAttribute('href');
    await page.waitForFunction(href=>globalThis.document.querySelector('.vhDealTrack [data-position="0"]')?.getAttribute('href') !== href,initial,{timeout:12000});
    await page.locator('.vhDealsLink').click();
    await page.waitForURL(url=>url.pathname === '/hotels' && url.searchParams.get('deals') === '1');
    await page.locator('.vhDealGrid a').nth(4).waitFor();
    assert.equal(await page.locator('.vhDealGrid a').count(),5);
    await rail.scrollIntoViewIfNeeded();
    const gridFirst = await page.locator('.vhDealGrid a').first().getAttribute('href');
    const previous = await featured.getAttribute('href');
    await page.waitForFunction(href => globalThis.document.querySelector('.vhDealTrack [data-position="0"]')?.getAttribute('href') !== href, previous, {timeout: 12000});
    assert.equal(await page.locator('.vhDealGrid a').first().getAttribute('href'),gridFirst);
    assert.equal(await page.locator('.travelHero').count(),0);
    assert.equal(await page.evaluate(()=>globalThis.document.documentElement.scrollWidth<=globalThis.innerWidth),true);
    singleDeal=true;
    await page.goto(`${server.base}/?lang=tr`);
    await page.mouse.move(1,1);
    await rail.waitFor({timeout:8000});
    await rail.scrollIntoViewIfNeeded();
    assert.equal(await rail.locator('a').count(),1);
    await page.waitForFunction(()=>globalThis.document.querySelector('.vhPhotoCount')?.textContent==='2 / 2',null,{timeout:13000});
    assert.equal(await rail.locator('b').first().innerText(),'−20%');
    const preference=page.locator('.travelSearchCard .heroPreference input');
    await page.goto(`${server.base}/hotels?lang=tr`);
    await destination.fill('Lisbon');
    await preference.fill('pool');
    await page.locator('.travelSearchCard .travelSearchButton').click();
    await results.getByText('Pool Hotel',{exact:true}).first().waitFor({timeout:7000});
    assert.equal(await results.locator('.smartStay input').inputValue(),'pool');
    await results.locator('.smartStay button').click();
    assert.equal(await preference.inputValue(),'');
    await results.locator('.travelHotelCard').nth(2).waitFor({timeout:5000});
    await page.goto(`${server.base}/?lang=tr`);
    assert.equal(await destination.count(),0);
    await preference.fill('Lisbon pool');
    await page.locator('.heroPreference button').click();
    await results.getByText('Pool Hotel',{exact:true}).first().waitFor({timeout:7000});
    extraDeals=true;
    await page.goto(`${server.base}/?lang=tr`);
    await rail.locator('a').nth(4).waitFor({timeout:8000});
    assert.equal(await page.locator('.travelShowcaseGrid .travelHotelCard').count(),1);
    extraDeals=false;
    singleDeal=false;
    console.log(`Passed ${width}px: type request, URL, metadata, pagination, nearby, both price orders and reset.`);
  }
  assert.deepEqual(errors,[]);console.log('All 18 languages render without overflow or runtime errors.');
} finally {await browser?.close();await server.close();}
