import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import { useFlowText } from '../../i18n/flowTranslations';
import { useLanguage } from '../../i18n/LanguageContext';
import { getTravelReservation, verifyTravelPayment } from '../../services/hotelsApi';
import { guides } from '../../../shared/crypto-guide';
import './CryptoPayment.css';

export default function DirectPayment({ booking, onBookingUpdated }) {
  const { language, t } = useLanguage();
  const ui = useFlowText();
  const p = booking.payment;
  const ref = booking.clientReference;
  const [hash, setHash] = useState(p.pendingHash || '');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const uri = p.networkKey === 'BTC' ? 'bitcoin:'+p.recipientAddress+'?amount='+p.expectedAmount : p.recipientAddress;
  const network = p.assetType === 'trc20' ? 'TRON (TRC20)' : p.assetType === 'spl' ? 'Solana (SPL)' : p.network;
  const remaining = Math.ceil((Date.parse(p.quoteExpiresAt)-now)/1000);
  const active = remaining>0 && !p.pendingHash && !busy && !notice;
  useEffect(()=>{
    let live=true;
    QRCode.toDataURL(uri,{width:208,margin:4}).then(src=>{if(live) setQr(src);}).catch(()=>{});
    const timer=setInterval(()=>setNow(Date.now()),1000);
    return ()=>{live=false;clearInterval(timer);};
  },[uri]);
  useEffect(()=>{
    if(!p.pendingHash) return;
    const controller=new AbortController();
    const timer=setInterval(async()=>{
      try {
        const b=await getTravelReservation(ref,controller.signal);
        if (b.paymentStatus==='paid' && !controller.signal.aborted) onBookingUpdated(b);
      } catch { /* The server keeps watching pending BTC payments. */ }
    },30000);
    return ()=>{clearInterval(timer);controller.abort();};
  },[ref,p.pendingHash,onBookingUpdated]);
  async function copy(value) {
    try { await navigator.clipboard.writeText(value); setCopied(value); }
    catch { window.getSelection()?.selectAllChildren(document.getElementById('direct-address')); }
  }
  async function verify(e) {
    e.preventDefault();
    if(busy || !hash.trim()) return;
    setBusy(true);
    setNotice('');
    try {
      const b=await verifyTravelPayment(ref,{transactionHash:hash.trim()});
      onBookingUpdated(b);
    } catch(err) {
      setNotice(err.status===425?'transactionNotConfirmed':err.status===400?'invalidTransaction':
        err.status===409?'invalidTransaction':'blockchainUnavailable');
    } finally { setBusy(false); }
  }
  return <section className="cryptoPaymentPanel vhDirect">
    <strong>{network} · {p.token}</strong>
    <p>{ui('Referans: ')}<bdi>{ref}</bdi></p>
    {active && <div className="cryptoPaymentManual">
      <p>{guides[language].direct}</p>
      <strong dir="ltr">{p.expectedAmount} {p.token} · {Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</strong>
      <p>{ui('{network} ağında tam olarak {amount} {token} gönder. Yanlış ağdaki transfer sistem tarafından kabul edilmez.',{network,amount:p.expectedAmount,token:p.token})}</p>
      {qr && <img src={qr} width="208" height="208" alt={network+' QR'} />}
      <strong>{ui('Alıcı cüzdan adresi')}</strong>
      <span className="cryptoPaymentAddress">
        <code dir="ltr" id="direct-address">{p.recipientAddress}</code>
        <button type="button" onClick={()=>copy(p.recipientAddress)}>{ui(copied===p.recipientAddress?'Kopyalandı':'Kopyala')}</button>
      </span>
      <p>{ui('İşlem ücreti için cüzdanda küçük bir miktar {gasToken} gerekir.',{gasToken:p.gasToken})}</p>
    </div>}
    {!(remaining>0) && !p.pendingHash && <p role="alert">{t('travelPayment.paymentMethod')} · ⏱ 00:00</p>}
    {p.pendingHash && <p role="status">{t('travelPayment.waitingForConfirmation')} · BTC (2)</p>}
    {(!active && !busy) && <p>{guides[language].status} <Link to="/support">{ui('Destek')}</Link></p>}
    {notice && <p role="alert" className="cryptoPaymentError">{notice === 'transactionNotConfirmed' ? t('travelPayment.transactionNotConfirmed') :
      notice === 'invalidTransaction' ? t('travelPayment.invalidTransaction') : t('travelPayment.blockchainUnavailable')}</p>}
    <form className="cryptoPaymentManual" onSubmit={verify}>
      <label>{ui("İşlem hash'i (TxID)")}
        <input dir="ltr" required value={hash} maxLength={88} autoComplete="off" spellCheck={false}
          onChange={e=>setHash(e.target.value)} placeholder={p.networkKey==='SOL'?'Signature':'TxID'} />
      </label>
      <button type="submit" className="cryptoPaymentManualVerify" disabled={busy || !hash.trim()}>
        {busy?t('travelPayment.verifyingPayment'):ui('Gönderimi doğrula ve devam et')}
      </button>
    </form>
    <Link to={'/travel/checkout?bookingRef='+encodeURIComponent(ref)}>{ui('Rezervasyon durum sayfasını aç')}</Link>
  </section>;
}
