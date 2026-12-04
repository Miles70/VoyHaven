import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyBooking } from '../../src/services/accountBookingFilter.js';
import { bookingFilterCopy } from '../../src/i18n/accountBookingFilters.js';
import { supportedLanguages } from '../../shared/languages.js';

const now = Date.parse('2026-12-04T14:00:00Z');
const hotel = { kind: 'hotel', status: 'confirmed', reservation: { bookingId: 'hotel', status: 'CONFIRMED' }, stay: { checkout: '2026-12-03' } };
const classify = overrides => classifyBooking({ ...hotel, ...overrides }, now);
test('only a verified stay with an elapsed checkout becomes past', () => {
  assert.equal(classify({}).group, 'past');
  for (const checkout of ['2026-12-04', '2026-12-09', '2026-02-31', null]) assert.equal(classify({stay:{checkout}}).group, 'active');
  for (const reservation of [{}, {bookingId:'ref', status:'PENDING_CONFIRMATION'}, {status:'CONFIRMED'}]) assert.equal(classify({reservation}).status, 'processing');
});
test('a round trip uses its final arrival and respects explicit offsets', () => {
  for (const [arrivalTime, group] of [['2026-12-04T15:00:00+02:00','past'], ['2026-12-04T13:00:00-02:00','active'], ['2026-12-04T13:00:00','active'], [null,'active']]) {
    assert.equal(classify({kind:'flight',flight:{segments:[{arrivalTime:'2026-11-30T00:00:00Z'},{arrivalTime}]}}).group,group);
  }
});
test('cancelled, expired and failed records keep distinct reasons', () => {
  for (const [status, expected] of [['CANCELLED','cancelled'],['CANCELED','cancelled'],['FAILED','failed'],['EXPIRED','expired']]) {
    assert.deepEqual(classify({status:'failed',reservation:{bookingId:'ref',status}}),{group:'cancelled',status:expected});
  }
  assert.equal(classify({paymentStatus:'failed'}).group,'cancelled');
});
test('the checkout deadline applies only to an outstanding unpaid session', () => {
  for (const paymentStatus of ['pending','unpaid']) {
    const booking={status:'awaiting_payment',reservation:{},paymentStatus};
    assert.equal(classify({...booking,paymentExpiresAt:new Date(now).toISOString()}).status,'expired');
    assert.equal(classify({...booking,paymentExpiresAt:new Date(now+1).toISOString()}).status,'awaiting_payment');
    assert.equal(classify({...booking,status:'processing',paymentStatus:'paid',paymentExpiresAt:new Date(now-1).toISOString()}).status,'processing');
  }
});
test('all supported languages have localized filters and empty states', () => {
  for(const lang of supportedLanguages) {
    const copy=bookingFilterCopy(lang);
    assert.deepEqual(Object.keys(copy.groups),['active','past','cancelled']);
    if(lang!=='en') assert.notEqual(copy.empty,bookingFilterCopy('en').empty);
  }
});
