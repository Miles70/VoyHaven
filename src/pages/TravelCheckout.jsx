import { useFlowText } from '../i18n/flowTranslations';
import { trackTravel } from '../services/analytics';
import RateConditions from "../components/RateConditions";
import { useLanguage } from "../i18n/LanguageContext";
import { useCustomerAuth } from "../context/CustomerAuthContext";
import { accountRequest } from "../services/customerApi";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  CreditCard,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
  WalletCards,
} from "lucide-react";

import ReservationResult from "../components/ReservationResult";
import DirectPayment from "../components/CryptoPayment/DirectPayment";
import CryptoPayment from "../components/CryptoPayment/CryptoPayment";
import NuiteeCardPayment from "../components/NuiteeCardPayment/NuiteeCardPayment";
import {
  getDirectNetworks,
  createCardPaymentSession,
  createTravelCheckout,
  finalizeCardPayment,
  getTravelReservation,
  verifyTravelPayment,
} from "../services/hotelsApi";
import "./TravelCheckout.css";

const NETWORK_LABELS = {
  BSC: "BNB Chain",
  ETH: "Ethereum", BTC: "Bitcoin", TRON: "TRON", SOL: "Solana",
};

const EVM_ASSETS = [
  { symbol: "USDT", networks: ["BSC", "ETH"] },
  { symbol: "USDC", networks: ["BSC", "ETH"] },
  { symbol: "BNB", networks: ["BSC"] },
  { symbol: "ETH", networks: ["ETH"] },
];

function formatMoney(amount, currency = "EUR", language = "en") {
  return new Intl.NumberFormat(language, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
}

function TravelCheckout() {
  const ui = useFlowText();

  const { customerSession } = useCustomerAuth();
  const [savedTravelers, setSavedTravelers] = useState([]);
  const [travelerError, setTravelerError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    setSavedTravelers([]); setTravelerError("");
    if (customerSession?.token) accountRequest("/preferences", { signal: controller.signal }).then(data => setSavedTravelers(data.travelers)).catch(e => { if (e.name !== "AbortError") setTravelerError(e.message); });
    return () => controller.abort();
  }, [customerSession?.token]);
  const location = useLocation();
  const { state } = location;
  const returnParams = new URLSearchParams(location.search);
  const cardReturnReference = returnParams.get("cardRef") || returnParams.get("bookingRef") || "";
  const isCardReturn = Boolean(cardReturnReference);
  const isCardPaymentReturn = Boolean(returnParams.get("cardRef"));

  const [returnState, setReturnState] = useState("idle");
  const [returnError, setReturnError] = useState("");
  const [returnBooking, setReturnBooking] = useState(null);
  const [returnAttempt, setReturnAttempt] = useState(0);

  useEffect(() => {
    if (!cardReturnReference) return undefined;

    let active = true, timer, polls = 0;
    setReturnState("loading"); setReturnError("");
    async function check(initial = false) {
      try {
        const booking = initial && isCardPaymentReturn
          ? await finalizeCardPayment(cardReturnReference)
          : await getTravelReservation(cardReturnReference);
        if (!active) return;
        setReturnBooking(booking);
        if (booking.status === 'confirmed') trackTravel('booking_confirmation_view');
        setReturnState(booking.status === "confirmed" ? "success" : "processing");
        if (booking.status === "processing" && ++polls < 30) timer = setTimeout(() => check(), 6000);
      } catch (e) { if (active) { setReturnState("error"); setReturnError(e.message); } }
    }
    check(true);
    return () => { active = false; clearTimeout(timer); };
  }, [cardReturnReference, isCardPaymentReturn, returnAttempt]);

  const hotel = state?.hotel;
  const { t, language } = useLanguage();
  const money = (amount, currency) => formatMoney(amount, currency, language);
  const [updatedPrebook, setUpdatedPrebook] = useState(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const prebook = updatedPrebook || state?.prebook;
  const offer = state?.offer || hotel?.offer;
  const adults = Math.max(Number(state?.adults) || 1, 1);

  const [form, setForm] = useState(() => ({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    guests: [{ firstName: "", lastName: "" }],
  }));
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [pairs, setPairs] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    if (!isCardReturn) getDirectNetworks(controller.signal).then(result => {
      if (!controller.signal.aborted && Array.isArray(result)) setPairs(result);
    }).catch(()=>{ /* Existing EVM methods remain available. */ });
    return () => controller.abort();
  }, [isCardReturn]);
  const assets = [...EVM_ASSETS, ...['BTC','SOL','TRX'].map(symbol=>({symbol,networks:[]}))]
    .map(a=>({...a,networks:[...a.networks,...pairs.filter(p=>p.token===a.symbol).map(p=>p.networkKey)]}))
    .filter(a=>a.networks.length);
  const [cryptoAsset, setCryptoAsset] = useState("USDT");
  const [cryptoNetwork, setCryptoNetwork] = useState("BSC");
  const [networkPickerOpen, setNetworkPickerOpen] = useState(null);
  const [submitState, setSubmitState] = useState("idle");
  const [error, setError] = useState("");
  const [cryptoBooking, setCryptoBooking] = useState(null);
  const [cardSession, setCardSession] = useState(null);

  const selectedCryptoAsset =
    assets.find((asset) => asset.symbol === cryptoAsset) ||
    assets[0];
  const selectedNetworkKey = selectedCryptoAsset.networks.includes(cryptoNetwork)
    ? cryptoNetwork
    : selectedCryptoAsset.networks[0];
  const selectedNetwork = NETWORK_LABELS[selectedNetworkKey];

  const confirmedHotelId = prebook?.hotelId || hotel?.hotelId || hotel?.id;
  const hotelName = hotel?.name || hotel?.hotelName || ui("Seçilen otel");
  const price = Number(
    cardSession?.amount ??
      prebook?.sellingPriceToUser ??
      prebook?.suggestedSellingPrice?.amount ??
      hotel?.offer?.suggestedSellingPrice?.amount ??
      0
  );
  const currency =
    cardSession?.currency ||
    prebook?.currency ||
    hotel?.offer?.suggestedSellingPrice?.currency ||
    "EUR";

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function updateGuest(index, field, value) {
    setForm((current) => ({
      ...current,
      guests: current.guests.map((guest, guestIndex) =>
        guestIndex === index ? { ...guest, [field]: value } : guest
      ),
    }));
  }

  function selectCryptoAsset(asset) {
    setCryptoAsset(asset.symbol);

    if (asset.networks.length === 1) {
      setCryptoNetwork(asset.networks[0]);
      setNetworkPickerOpen(null);
      return;
    }

    if (!asset.networks.includes(cryptoNetwork)) {
      setCryptoNetwork(asset.networks[0]);
    }

    setNetworkPickerOpen((current) =>
      current === asset.symbol ? null : asset.symbol
    );
  }

  function selectCryptoNetwork(networkKey) {
    setCryptoNetwork(networkKey);
    setNetworkPickerOpen(null);
  }

  async function submit(event) {
    event.preventDefault();
    if (!offer?.offerId || submitState === "loading" || !termsAccepted) return;

    setSubmitState("loading");
    setError("");

    try {
      const holder = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
      };
      const primaryGuest = form.guests[0];
      const guests = [
        {
          ...primaryGuest,
          email: form.email,
          occupancyNumber: 1,
        },
      ];

      trackTravel('payment_start', { paymentMethod });
      const stay = { hotelId: confirmedHotelId, hotelName, checkin: state.checkin, checkout: state.checkout, adults: state.adults };
      if (paymentMethod === "card") {
        const result = await createCardPaymentSession({
          acceptedRevision: prebook.revision,
          stay,
          offerId: offer.offerId,
          holder,
          guests,
        });
        setCardSession(result.paymentSession);
        setSubmitState("success");
        trackTravel('payment_ready', { paymentMethod }, result.paymentSession?.clientReference);
        return;
      }

      const result = await createTravelCheckout({
        acceptedRevision: prebook.revision,
        stay,
        offerId: offer.offerId,
        holder,
        guests,
        cryptoAsset,
        cryptoNetwork: selectedNetworkKey,
      });
      setCryptoBooking(result);
      setSubmitState("success");
      trackTravel('payment_ready', { paymentMethod }, result.clientReference);
    } catch (bookingError) {
      trackTravel('payment_error', { paymentMethod });
      if (bookingError.code === 'HOTEL_TERMS_CHANGED' && bookingError.prebook) {
        const next = bookingError.prebook;
        const changes = [];
        if (next.total !== prebook.total || next.currency !== prebook.currency) changes.push('price');
        const previousRooms = prebook.conditions?.rooms || [], nextRooms = next.conditions?.rooms || [];
        const differs = pick => JSON.stringify(previousRooms.map(pick)) !== JSON.stringify(nextRooms.map(pick));
        if (differs(r => [r.refundability, r.cancellationPolicies])) changes.push('cancellation');
        if (differs(r => [r.mealPlan, r.mealPlanName])) changes.push('meal');
        if (differs(r => r.taxesAndFees)) changes.push('charges');
        if (differs(r => [r.roomName, r.adults, r.children])) changes.push('room');
        if (next.bookingConditions !== prebook.bookingConditions) changes.push('conditions');
        setUpdatedPrebook({ ...next, changes });
        setTermsAccepted(false);
        setSubmitState('idle');
        return;
      }
      setSubmitState("error");
      setError(
        bookingError.message || "Rezervasyon şu anda tamamlanamadı."
      );
    }
  }

  if (isCardReturn && returnBooking?.paymentStatus !== 'paid' && ['awaiting_payment','expired'].includes(returnBooking?.status) &&
      ['BTC','TRON','SOL'].includes(returnBooking.payment?.networkKey)) {
    return <main className="travelCheckoutState"><DirectPayment booking={returnBooking} onBookingUpdated={setReturnBooking} /></main>;
  }
  if (isCardReturn) return <main className="travelCheckoutState">{returnError && <p role="alert">{ui(returnError)}</p>}{returnBooking ? <ReservationResult booking={returnBooking} onRefresh={() => setReturnAttempt(v => v + 1)} /> : <><h1>{returnState === "error" ? ui("Rezervasyon kontrol edilemedi") : ui("Rezervasyon kontrol ediliyor")}</h1><strong>{ui("Referans: ")}{cardReturnReference}</strong><button onClick={() => setReturnAttempt(v => v + 1)}>{ui("Durumu kontrol et")}</button></>}</main>;

  if (!hotel || !prebook || !offer?.offerId) {
    return (
      <main className="travelCheckoutState">
        <AlertCircle size={30} />
        <h1>{ui("Rezervasyon oturumu bulunamadı")}</h1>
        <p>{ui("Oda ve güncel fiyat yeniden kontrol edilmelidir.")}</p>
        <Link to="/travel">{ui("Otel aramasına dön")}</Link>
      </main>
    );
  }

  if (cryptoBooking?.status === "confirmed" || cryptoBooking?.paymentStatus === "paid") return <main className="travelCheckoutState"><ReservationResult booking={cryptoBooking} onRefresh={async () => { try { setCryptoBooking(await getTravelReservation(cryptoBooking.clientReference)); } catch (e) { setError(e.message); } }} />{error && <p role="alert">{ui(error)}</p>}<Link to={`/travel/checkout?bookingRef=${encodeURIComponent(cryptoBooking.clientReference)}`}>{ui("Rezervasyon durum sayfasını aç")}</Link></main>;

  const cardReturnUrl = cardSession
    ? `${window.location.origin}/travel/checkout?cardRef=${encodeURIComponent(
        cardSession.clientReference
      )}`
    : "";

  return (
    <main className="travelCheckoutPage">
      <div className="travelCheckoutContainer">
        <Link
          className="travelCheckoutBack"
          to={`/travel/hotels/${encodeURIComponent(confirmedHotelId)}`}
        >
          <ArrowLeft size={18} />{ui(" Otele dön ")}</Link>

        <div className="travelCheckoutGrid">
          <section>
            <span className="travelCheckoutEyebrow">{ui("GÜVENLİ REZERVASYON")}</span>
            <h1>{ui("Misafir bilgileri")}</h1>
            <p className="travelCheckoutLead">{ui(" Bilgileri kontrol et. Oda ve toplam fiyat yeniden doğrulanır; ardından kart veya kripto ile güvenli ödeme adımına geçersin. ")}</p>

            {cardSession ? (
              <NuiteeCardPayment
                session={cardSession}
                returnUrl={cardReturnUrl}
              />
            ) : cryptoBooking && ['BTC','SOL','TRON'].includes(cryptoBooking.payment?.networkKey) ? (
              <DirectPayment booking={cryptoBooking} onBookingUpdated={setCryptoBooking} />
            ) : cryptoBooking ? (
              <CryptoPayment
                booking={cryptoBooking}
                onBookingUpdated={setCryptoBooking}
                verifyPaymentRequest={verifyTravelPayment}
                forceDisplay
              />
            ) : (
              <form onSubmit={submit} className="travelCheckoutForm">
                {savedTravelers.length > 0 && <label className="checkoutSavedTraveler">{ui("Kayıtlı yolcu bilgilerini kullan")}<select defaultValue="" onChange={event => { const person = savedTravelers.find(p => p._id === event.target.value); if (!person) return; setForm(current => ({ ...current, firstName: person.firstName, lastName: person.lastName, email: person.email || current.email, phone: person.phone || current.phone, guests: current.guests.map((g, i) => i === 0 ? { ...g, firstName: person.firstName, lastName: person.lastName } : g) })); }}><option value="">{ui("Yolcu seç")}</option>{savedTravelers.map(p => <option key={p._id} value={p._id}>{p.firstName} {p.lastName}</option>)}</select></label>}
                {travelerError && <p role="status">{ui("Kayıtlı yolcular yüklenemedi. Bilgilerini aşağıdan doldurabilirsin.")}</p>}
                <div className="travelCheckoutFormGrid">
                  <label>{ui(" Ad ")}<input
                      required
                      value={form.firstName}
                      onChange={(event) =>
                        updateField("firstName", event.target.value)
                      }
                      autoComplete="given-name"
                    />
                  </label>
                  <label>{ui(" Soyad ")}<input
                      required
                      value={form.lastName}
                      onChange={(event) =>
                        updateField("lastName", event.target.value)
                      }
                      autoComplete="family-name"
                    />
                  </label>
                  <label className="travelCheckoutWide">{ui(" E-posta ")}<input
                      required
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      autoComplete="email"
                    />
                  </label>
                  <label className="travelCheckoutWide">{ui(" Telefon ")}<input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(event) =>
                        updateField("phone", event.target.value)
                      }
                      autoComplete="tel"
                    />
                  </label>
                </div>

                <div className="travelGuestFields">
                  <h2>{ui("Oda ana misafiri")}</h2>
                  <p className="travelCheckoutSecurity">{ui(" Rezervasyon sistemi oda başına bir ana misafir ister.")}{ui(" ")}
                    {adults}{ui(" yetişkin bilgisi rezervasyonda korunur. ")}</p>

                  {form.guests.map((guest, index) => (
                    <div className="travelCheckoutFormGrid" key={index}>
                      <strong className="travelCheckoutWide">{ui("Oda 1")}</strong>
                      <label>{ui(" Ad ")}<input
                          required
                          value={guest.firstName}
                          onChange={(event) =>
                            updateGuest(index, "firstName", event.target.value)
                          }
                        />
                      </label>
                      <label>{ui(" Soyad ")}<input
                          required
                          value={guest.lastName}
                          onChange={(event) =>
                            updateGuest(index, "lastName", event.target.value)
                          }
                        />
                      </label>
                    </div>
                  ))}
                </div>

                <div
                  className="travelPaymentChoice"
                  role="group"
                  aria-label={ui("Ödeme yöntemi")}
                >
                  <button
                    type="button"
                    className={
                      paymentMethod === "card"
                        ? "travelPaymentOption travelPaymentOption--active"
                        : "travelPaymentOption"
                    }
                    onClick={() => setPaymentMethod("card")}
                  >
                    <CreditCard size={21} />
                    <span>
                      <strong>{ui("Kart / Cüzdan")}</strong>
                      <small>{ui("VoyHaven · 3D Secure destekli")}</small>
                    </span>
                  </button>

                  <button
                    type="button"
                    className={
                      paymentMethod === "crypto"
                        ? "travelPaymentOption travelPaymentOption--active"
                        : "travelPaymentOption"
                    }
                    onClick={() => setPaymentMethod("crypto")}
                  >
                    <WalletCards size={21} />
                    <span>
                      <strong>{ui("Kripto")}</strong>
                      <small>{assets.map(a=>a.symbol).join(" · ")}</small>
                    </span>
                  </button>
                </div>

                {paymentMethod === "crypto" && (
                  <div className="travelCryptoPicker">
                    <div
                      className="travelCryptoAssetChoice"
                      role="group"
                      aria-label={ui("Kripto ödeme birimi")}
                    >
                      {assets.map((asset) => {
                        const isSelected = cryptoAsset === asset.symbol;
                        const hasNetworkChoice = asset.networks.length > 1;
                        const assetNetworkKey = isSelected
                          ? selectedNetworkKey
                          : asset.networks[0];

                        return (
                          <button
                            key={asset.symbol}
                            type="button"
                            className={
                              isSelected
                                ? "travelCryptoAsset travelCryptoAsset--active"
                                : "travelCryptoAsset"
                            }
                            onClick={() => selectCryptoAsset(asset)}
                            aria-expanded={
                              hasNetworkChoice
                                ? networkPickerOpen === asset.symbol
                                : undefined
                            }
                          >
                            <span className="travelCryptoAssetText">
                              <strong>{asset.symbol}</strong>
                              <small>{assetNetworkKey === "TRON" && asset.symbol === "USDT" ? "TRC20" : NETWORK_LABELS[assetNetworkKey]}</small>
                            </span>
                            {hasNetworkChoice && (
                              <ChevronDown
                                className={
                                  networkPickerOpen === asset.symbol
                                    ? "travelCryptoChevron travelCryptoChevron--open"
                                    : "travelCryptoChevron"
                                }
                                size={17}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {networkPickerOpen &&
                      ["USDT", "USDC"].includes(networkPickerOpen) && (
                        <div className="travelCryptoNetworkPicker">
                          <span>{networkPickerOpen}{ui(" için ağ seç")}</span>
                          <div
                            className="travelCryptoNetworkOptions"
                            role="group"
                            aria-label={`${networkPickerOpen} · ${t("travelPayment.network")}`}
                          >
                            {selectedCryptoAsset.networks.map((networkKey) => (
                              <button
                                key={networkKey}
                                type="button"
                                className={
                                  cryptoAsset === networkPickerOpen &&
                                  selectedNetworkKey === networkKey
                                    ? "travelCryptoNetwork travelCryptoNetwork--active"
                                    : "travelCryptoNetwork"
                                }
                                onClick={() => {
                                  setCryptoAsset(networkPickerOpen);
                                  selectCryptoNetwork(networkKey);
                                }}
                              >
                                <strong>{NETWORK_LABELS[networkKey]}</strong>
                                <small>
                                  {networkKey === "TRON" ? "TRC20 · TRX" : networkKey === "SOL" ? "SPL · SOL" : networkKey === "BSC"
                                    ? ui("BNB ile gas")
                                    : ui("ETH ile gas")}
                                </small>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                )}

                {prebook.changes?.length > 0 && <div className="rateTermsUpdate" role="alert">
                  <h2>{t('rateConditions.updated')}</h2>
                  <ul>{prebook.changes.map(change => <li key={change}>{t(`rateConditions.${change === 'price' ? 'priceChanged' : change === 'cancellation' ? 'cancellationChanged' : change === 'meal' ? 'mealChanged' : change === 'charges' ? 'chargesChanged' : change === 'room' ? 'roomChanged' : 'conditionsChanged'}`)}</li>)}</ul>
                </div>}
                <RateConditions conditions={prebook.conditions} bookingConditions={prebook.bookingConditions} confirmed />
                <label className="rateTermsAccept"><input type="checkbox" checked={termsAccepted} required onChange={event => setTermsAccepted(event.target.checked)} /><span>{t('rateConditions.accept')} · {money(price, currency)}</span></label>
                {error && (
                  <p className="travelCheckoutError">
                    <AlertCircle size={17} /> {ui(error)}
                  </p>
                )}

                <button
                  className="travelCheckoutSubmit"
                  disabled={submitState === "loading" || !termsAccepted}
                  type="submit"
                >
                  {submitState === "loading" ? (
                    <LoaderCircle className="travelSpin" size={19} />
                  ) : (
                    <LockKeyhole size={18} />
                  )}
                  {submitState === "loading"
                    ? ui("Fiyat ve oda doğrulanıyor")
                    : paymentMethod === "card"
                      ? ui("Güvenli kart ödeme formunu aç")
                      : `${cryptoAsset} · ${selectedNetwork} · ${ui("Ödemeye geç")}`}
                </button>

                <p className="travelCheckoutSecurity">
                  <ShieldCheck size={16} />
                  {paymentMethod === "card"
                    ? ui("Kart bilgileri VoyHaven sunucusuna girmez; güvenli ödeme altyapısında işlenir.")
                    : ui("{network} ağında tam tutarı gönder. Transfer zincirde doğrulandıktan sonra rezervasyon işleme alınır.", { network: selectedNetwork })}
                </p>
              </form>
            )}
          </section>

          <aside className="travelCheckoutSummary">
            <span>{ui("REZERVASYON ÖZETİ")}</span>
            <h2>{hotelName}</h2>
            <dl>
              <div>
                <dt>{ui("Giriş")}</dt>
                <dd>{state.checkin}</dd>
              </div>
              <div>
                <dt>{ui("Çıkış")}</dt>
                <dd>{state.checkout}</dd>
              </div>
              <div>
                <dt>{ui("Misafir")}</dt>
                <dd>{adults}{ui(" yetişkin")}</dd>
              </div>
              {cardSession && (
                <div>
                  <dt>{ui("Ödeme")}</dt>
                  <dd>{ui("Kart · VoyHaven")}</dd>
                </div>
              )}
              {!cardSession &&
                !cryptoBooking &&
                paymentMethod === "crypto" && (
                  <div>
                    <dt>{ui("Kripto")}</dt>
                    <dd>
                      {cryptoAsset} · {selectedNetwork}
                    </dd>
                  </div>
                )}
              {cryptoBooking && (
                <div>
                  <dt>{ui("Ödeme")}</dt>
                  <dd>
                    {cryptoBooking.payment?.token} ·{ui(" ")}
                    {cryptoBooking.payment?.network}
                  </dd>
                </div>
              )}
            </dl>

            <div className="travelCheckoutTotal">
              <span>
                {cardSession
                  ? ui("Kartla çekilecek toplam")
                  : ui("Toplam konaklama")}
              </span>
              <strong>{money(price, currency)}</strong>
            </div>

            {(cardSession || cryptoBooking) && <RateConditions conditions={prebook.conditions} bookingConditions={prebook.bookingConditions} confirmed />}
            {cardSession && (
              <p className="travelCheckoutPriceVerified">{ui(" Fiyat ödeme öncesi yeniden doğrulandı. ")}</p>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}

export default TravelCheckout;
