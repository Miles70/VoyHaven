import { directConfig } from '../config/directNetworks.js';
import { createCryptoPaymentQuote } from './cryptoQuote.js';
import { probeNetwork, units } from './directTransfers.js';
import { TravelBooking } from '../models/TravelBooking.js';

let cached;
export function availableNetworks() {
  if (cached?.until > Date.now()) return cached.promise;
  const promise = Promise.all([['BTC','BTC'],['TRX','TRON'],['SOL','SOL']].map(async ([token,key])=>{
    const c = directConfig(token,key);
    if (!c.configured) return [];
    const [node, price] = await Promise.allSettled([
      probeNetwork(c), createCryptoPaymentQuote({asset:token,usdAmount:100}),
    ]);
    const ready = node.status === 'fulfilled';
    const priced = price.status === 'fulfilled';
    console.info('Hotel payments:', key, 'node',ready,'price',priced);
    if (!ready) return [];
    return [...(priced ? [token] : []), ...(key==='TRON'?['USDT']:key==='SOL'?['USDT','USDC']:[])]
      .map(asset=>({token:asset,networkKey:key}));
  })).then(lists=>lists.flat());
  cached = {until:Date.now()+60000,promise};
  return promise;
}

// Public blockchain hashes alone do not identify a booking. Reserve a distinct
// atomic amount per wallet/asset before displaying it to the customer.
export async function reserveAmount(config, quote) {
  const decimals = config.tokenDecimals;
  const amount = units(quote.expectedAmount, decimals);
  const collection = TravelBooking.db.collection('directPaymentAmounts');
  const prefix = [config.networkKey,config.token,config.recipientAddress].join(':');
  for (let i=0n;i<32n && i<amount;i++) {
    // On collision round down by the smallest possible unit, never add a fee.
    if (Number(i)*Number(quote.usdPrice)/10**decimals > 0.01) break;
    const key = prefix+':'+(amount-i);
    try {
      await collection.updateOne({_id:key,until:{$lte:new Date()}},
        {$set:{until:new Date(Date.now()+86400000)}},{upsert:true});
      const digits = (amount-i).toString().padStart(decimals+1,'0');
      return digits.slice(0,-decimals)+'.'+digits.slice(-decimals);
    } catch(e) { if (e.code!==11000) throw e; }
  }
  throw Object.assign(new Error('Please select a different payment method.'),{statusCode:409});
}
