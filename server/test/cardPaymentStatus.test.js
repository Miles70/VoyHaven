import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyCardIntent, openCardCredentials, readCardPaymentStatus, sealCardCredentials, stripeCredentials, stripeMinorAmount } from '../src/services/cardPaymentStatus.js';
import { finalizeCardBooking } from '../src/services/finalizeBooking.js';

const booking = { _id: 'fixture', status: 'awaiting_payment', total: 42.42, currency: 'EUR', payment: { method: 'card', transactionId: 'pi_fixture' } };
const intent = { id: 'pi_fixture', object: 'payment_intent', livemode: false, amount: 4242, currency: 'eur', status: 'succeeded' };

test('only matching Stripe identity, amount, currency, environment and authorized status pass', () => {
  assert.equal(classifyCardIntent(intent, booking, 'sandbox'), 'verified');
  assert.equal(classifyCardIntent({ ...intent, status: 'requires_capture', amount_capturable: 4242 }, booking, 'sandbox'), 'verified');
  for (const mismatch of [{ id: 'pi_other' }, { amount: 4243 }, { currency: 'usd' }, { livemode: true }, { object: 'charge' }]) {
    assert.equal(classifyCardIntent({ ...intent, ...mismatch }, booking, 'sandbox'), 'unverified');
  }
  for (const status of ['processing', 'requires_action', 'requires_payment_method', 'requires_confirmation']) {
    assert.equal(classifyCardIntent({ ...intent, status }, booking, 'sandbox'), 'pending');
  }
  assert.equal(classifyCardIntent({ ...intent, status: 'canceled' }, booking, 'sandbox'), 'canceled');
  assert.equal(classifyCardIntent({ ...intent, amount_received: 1 }, booking, 'sandbox'), 'pending');
  assert.equal(classifyCardIntent({ ...intent, status: 'requires_capture', amount_capturable: 1 }, booking, 'sandbox'), 'pending');
  assert.equal(stripeMinorAmount(324, 'JPY'), 324);
  assert.equal(stripeMinorAmount(10.23, 'KWD'), 10230);
  assert.equal(stripeMinorAmount(10.231, 'KWD'), null);
  assert.equal(stripeMinorAmount(10, 'UGX'), 1000);
  assert.equal(stripeMinorAmount(10.23, 'UGX'), null);
});

test('server retrieves the intent at a fixed Stripe origin with credentials bound to the stored transaction', async () => {
  const oldKey = process.env.NUITEE_API_KEY;
  process.env.NUITEE_API_KEY = 'sand_isolated_fixture';
  try {
    const credentials = stripeCredentials({ transactionId: intent.id, secretKey: 'pi_fixture_secret_fixture', publishableKey: 'pk_test_fixture' }, 'sandbox');
    const sealed = sealCardCredentials(credentials, intent.id);
    assert.ok(!sealed.includes(credentials.secretKey));
    assert.throws(() => openCardCredentials(sealed, 'pi_other'));
    const fetchIntent = async (url, options) => {
      assert.equal(url.origin, 'https://api.stripe.com');
      assert.equal(url.pathname, '/v1/payment_intents/pi_fixture');
      assert.equal(url.searchParams.get('client_secret'), credentials.secretKey);
      assert.equal(options.headers.Authorization, 'Bearer pk_test_fixture');
      assert.equal(options.redirect, 'error');
      return Response.json(intent);
    };
    assert.equal(await readCardPaymentStatus({ ...booking, cardCredentials: sealed }, { fetchIntent }), 'verified');
    assert.equal(await readCardPaymentStatus({ ...booking, cardCredentials: sealed }, { fetchIntent: async () => Response.json({}, { status: 503 }) }), 'unverified');
    assert.equal(await readCardPaymentStatus(booking, { legacySecret: 'pi_other_secret_fixture', fetchIntent }), 'unverified');
  } finally {
    if (oldKey === undefined) delete process.env.NUITEE_API_KEY;
    else process.env.NUITEE_API_KEY = oldKey;
  }
});

test('local expiry retains the payment lock; only Stripe cancellation makes it terminal', async () => {
  const expired = { ...booking, paymentExpiresAt: new Date(0) };
  const bookings = {
    async findOneAndUpdate(filter, update) {
      assert.equal(filter.bookingAttemptAt, null);
      return update.$set;
    },
  };
  const options = { bookings, finalize: () => assert.fail('unverified payment cannot finalize') };
  const result = await finalizeCardBooking(expired, { ...options, readStatus: async () => 'unverified' });
  assert.equal(result.status, 'expired');
  assert.equal(result.paymentStatus, undefined);
  const canceled = await finalizeCardBooking(expired, { ...options, readStatus: async () => 'canceled' });
  assert.equal(canceled.status, 'expired');
  assert.equal(canceled.paymentStatus, 'failed');
  assert.equal(canceled['payment.terminalStatus'], 'canceled');
});

test('Nuitée hotel transaction reference and Stripe intent ID remain separate', async () => {
  const oldKey = process.env.NUITEE_API_KEY;
  process.env.NUITEE_API_KEY = 'sand_isolated_fixture';
  try {
    const providerReference = 'nuitee-transaction-fixture';
    const credentials = stripeCredentials({ transactionId: providerReference, secretKey: 'pi_fixture_secret_fixture', publishableKey: 'pk_test_fixture' }, 'sandbox');
    assert.equal(credentials.intentId, 'pi_fixture');
    const record = {
      ...booking, payment: { method: 'card', transactionId: providerReference, stripeIntentId: credentials.intentId },
      cardCredentials: sealCardCredentials(credentials, providerReference),
    };
    const status = await readCardPaymentStatus(record, { fetchIntent: async url => {
      assert.equal(url.pathname, '/v1/payment_intents/pi_fixture');
      return Response.json(intent);
    } });
    assert.equal(status, 'verified');
    assert.equal(record.payment.transactionId, providerReference);
    assert.throws(() => stripeCredentials({ transactionId: 'pi_other', secretKey: 'pi_fixture_secret_fixture', publishableKey: 'pk_test_fixture' }, 'sandbox'));
  } finally {
    if (oldKey === undefined) delete process.env.NUITEE_API_KEY; else process.env.NUITEE_API_KEY = oldKey;
  }
});
