import { TravelBooking } from '../models/TravelBooking.js';
import { verifyTravelCryptoPayment } from './travelPaymentVerification.js';
import { finalizeBooking } from './finalizeBooking.js';
import { availableNetworks } from './directCheckout.js';

export function startDirectMonitor() {
  void availableNetworks().catch(()=>console.warn('Hotel network check unavailable'));
  let running=false;
  const tick = async ()=>{
    if (running) return;
    running=true;
    try {
      const jobs = await TravelBooking.find({
        'payment.networkKey':'BTC','payment.pendingHash':{$type:'string'},
        paymentStatus:'pending',status:{$in:['awaiting_payment','expired']},
        paymentExpiresAt:{$gte:new Date(Date.now()-7200000)},
      }).sort({updatedAt:1}).limit(20);
      for (const booking of jobs) {
        try {
          const result = await verifyTravelCryptoPayment({booking,transactionHash:booking.payment.pendingHash});
          if (result.paymentStatus==='paid') await finalizeBooking(result);
        } catch (e) { console.warn('Bitcoin confirmation retry', e.statusCode || 'unavailable'); }
      }
    } catch { console.warn('Bitcoin confirmation queue unavailable'); }
    finally { running=false; }
  };
  const timer=setInterval(tick,60000);
  timer.unref();
  return ()=>clearInterval(timer);
}
