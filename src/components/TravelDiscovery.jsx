import { worldCities } from "../../seo/destinations.js";
import { dealLabels } from "../services/hotelDeals.js";
import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { SlidersHorizontal, ArrowUpDown, Search, ChevronDown, ArrowRight, MapPin, CalendarDays, ShieldCheck, Ticket, RefreshCw, Luggage, ClipboardCheck, Headphones } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import questionTranslations from '../i18n/travelQuestionTranslations';
import { defaultHotelFilters, showcaseDestinations } from "../services/hotelDiscovery.js";

export function DestinationDiscovery({ hotels, checkin, checkout, adults }) {
  const { t, language } = useLanguage();
  const destinations = showcaseDestinations(hotels);
  return (
    <section className="travelDiscoverySection" aria-labelledby="travel-destinations-title">
      <div className="travelContainer">
        <div className="travelDiscoveryHeading">
          <h2 id="travel-destinations-title">{t("discovery.destinationsTitle")}</h2>
          <p>{t("discovery.destinationsText")}</p>
        </div>
        <nav aria-labelledby="travel-destinations-title" style={{ display: "flex", flexWrap: "wrap", gap: "12px 20px", marginBottom: 20 }}>
          {worldCities(language).map(({ slug, city, href }) => (
            <a key={slug} style={{ color: "inherit", textUnderlineOffset: 4 }}
              href={href + "&" + new URLSearchParams({ checkin, checkout, adults: String(adults) })}>{city}</a>
          ))}
        </nav>
        <div className="travelDestinationGrid">
          {destinations.map((destination) => (
            <Link key={destination.key} className="travelDestinationCard" to={`/hotels?${new URLSearchParams({ cityName: destination.city, ...(/^[A-Z]{2}$/.test(String(destination.country || "").toUpperCase()) ? { countryCode: String(destination.country).toUpperCase() } : {}), checkin, checkout, adults: String(adults), auto: "1" })}`}>
              <img src={destination.image} alt="" loading="lazy" />
              <div>
                <span><MapPin size={16} aria-hidden="true" />{destination.city}</span>
                <small>{t("discovery.discoverHotels")} <ArrowRight size={16} aria-hidden="true" /></small>
              </div>
            </Link>
          ))}
        </div>
        {destinations.length > 0 && <p className="travelDiscoveryCaption">{t("discovery.destinationPhotoNote")}</p>}
      </div>
    </section>
  );
}

export function TravelQuestions() {
  const { t, language } = useLanguage();
  const copy = questionTranslations[language] || questionTranslations.en;
  const cards = [
    [CalendarDays, t('discovery.datesQuestion'), t('discovery.datesAnswer')],
    [ShieldCheck, t('discovery.cancellationQuestion'), t('discovery.cancellationAnswer')],
    [Ticket, t('discovery.bookingQuestion'), t('discovery.bookingAnswer')],
    [RefreshCw, copy.priceQuestion, copy.priceAnswer],
    [Luggage, copy.baggageQuestion, copy.baggageAnswer],
    [ClipboardCheck, copy.checkQuestion, copy.checkAnswer],
  ];
  return (
    <section className="travelQuestionsSection" aria-labelledby="travel-questions-title">
      <div className="travelContainer travelQuestionsLayout">
        <div className="travelQuestionsHeader">
          <div className="travelDiscoveryHeading">
            <h2 id="travel-questions-title">{t('discovery.questionsTitle')}</h2>
            <p>{t('discovery.questionsText')}</p>
          </div>
          <Link className="travelQuestionsSupport" to={`/support?lang=${language}`}><Headphones size={19} aria-hidden="true" />{t('discovery.support')} <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className="travelQuestionCards">
          {cards.map(([Icon, question, answer], index) => <article className={`travelQuestionCard travelQuestionCard--${index + 1}`} key={question}>
            <span className="travelQuestionIcon"><Icon size={23} strokeWidth={1.8} aria-hidden="true" /></span>
            <h3>{question}</h3>
            <p>{answer}</p>
          </article>)}
        </div>
      </div>
    </section>
  );
}

const stayDateLabels = {
  en: ["Check-in", "Check-out"], tr: ["Giriş", "Çıkış"],
  de: ["Anreise", "Abreise"], fr: ["Arrivée", "Départ"],
  ru: ["Заезд", "Выезд"], es: ["Entrada", "Salida"],
  ar: ["تسجيل الوصول", "تسجيل المغادرة"], pt: ["Check-in", "Check-out"],
  it: ["Arrivo", "Partenza"], zh: ["入住", "退房"],
  nl: ["Inchecken", "Uitchecken"], nb: ["Innsjekking", "Utsjekking"],
  sv: ["Incheckning", "Utcheckning"], da: ["Indtjekning", "Udtjekning"],
  fi: ["Sisäänkirjautuminen", "Uloskirjautuminen"], ja: ["チェックイン", "チェックアウト"],
  ko: ["체크인", "체크아웃"], pl: ["Zameldowanie", "Wymeldowanie"],
};

export function HotelDateField({ departure = false, hero = false, onChange, value, ...inputProps }) {
  const { language } = useLanguage();
  const label = (stayDateLabels[language] || stayDateLabels.en)[departure ? 1 : 0];
  const locale = language === "en" ? "en-GB" : language;
  // A stay date is a calendar day, independent of the guest's time zone.
  const date = new Date(value + "T00:00:00Z");
  const display = Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(locale, {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });
  return (
    <label className={hero ? "travelField" : undefined}>
      <span>{label}</span>
      <div className="hotelDateControl">
        <CalendarDays size={16} aria-hidden="true" />
        <span aria-hidden="true" dir="auto">{display}</span>
        <input {...inputProps} lang={locale} type="date" value={value}
          onChange={event => onChange(event.target.value)} />
      </div>
    </label>
  );
}

export function HotelResultControls({ filters, onChange, currency, visibleCount, loadedCount, hasMore, destination, onDestinationChange, onDestinationSearch, checkin, checkout, minimumCheckin, minimumCheckout, onCheckinChange, onCheckoutChange, adults, onAdultsChange, nearby }) {
  const { t, language } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const activeCount = [filters.name.trim(), filters.stars, filters.rating, currency && filters.maxPrice, filters.dealsOnly].filter(Boolean).length;
  const changed = activeCount > 0 || filters.sort !== defaultHotelFilters.sort;
  const update = (key) => (event) => onChange({ ...filters, [key]: event.target.value });
  return (
    <div className="travelResultControls">
      <form className="travelResultDestination" onSubmit={event => { event.preventDefault(); onDestinationSearch(); }}>
        <label>
          <span>{t("travelPage.services.hotels.locationLabel")}</span>
          <input type="search" required={!nearby} placeholder={nearby ? t("travelPage.nearby.title") : undefined} value={destination} onChange={event => onDestinationChange(event.target.value)} />
        </label>
        <HotelDateField required value={checkin} min={minimumCheckin} onChange={onCheckinChange} />
        <HotelDateField departure required value={checkout} min={minimumCheckout} onChange={onCheckoutChange} />
        <label>
          <span>{t("travelPage.search.guests")}</span>
          <select value={adults} onChange={event => onAdultsChange(Number(event.target.value))}>
            {[1, 2, 3, 4, 5].map(count => <option key={count} value={count}>{t(`travelPage.search.people${count}`)}</option>)}
          </select>
        </label>
        <button type="submit"><Search size={17} aria-hidden="true" />{t("travelPage.services.hotels.button")}</button>
      </form>
      <div className="travelFilterBar">
        <button type="button" className="travelFilterToggle" aria-expanded={expanded}
          aria-controls={panelId} onClick={() => setExpanded(open => !open)}>
          <SlidersHorizontal size={17} aria-hidden="true" />
          {t("discovery.filters")}
          {activeCount > 0 && <span>{activeCount}</span>}
          <ChevronDown size={15} aria-hidden="true" />
        </button>
        <label className="travelFilterSort">
          <ArrowUpDown size={16} aria-hidden="true" />
          <select aria-label={t("discovery.sort")} value={filters.sort} onChange={update("sort")}>
            <option value="recommended">{t("discovery.defaultOrder")}</option>
            {currency && <>
              <option value="priceAsc">{t("discovery.priceAsc")}</option>
              <option value="priceDesc">{t("discovery.priceDesc")}</option>
            </>}
            <option value="rating">{t("discovery.rating")}</option>
          </select>
        </label>
        {changed && (
          <div className="travelFilterActions">
            {activeCount > 0 && <span role="status">{visibleCount} / {loadedCount}</span>}
            <button type="button" onClick={() => onChange({ ...defaultHotelFilters })}>
              {t("discovery.reset")}
            </button>
          </div>
        )}
      </div>
      <div id={panelId} hidden={!expanded} className="travelFilterPanel">
        <div className="travelFilterFields">
          <label><span>{t("discovery.hotelName")}</span><input type="search" value={filters.name} onChange={update("name")} /></label>
          <label><span>{t("discovery.stars")}</span><select value={filters.stars} onChange={update("stars")}><option value="">{t("discovery.all")}</option>{[3, 4, 5].map((stars) => <option key={stars} value={stars}>{stars}★+</option>)}</select></label>
          <label><span>{t("discovery.rating")}</span><select value={filters.rating} onChange={update("rating")}><option value="">{t("discovery.all")}</option>{[7, 8, 9].map((rating) => <option key={rating} value={rating}>{rating}+/10</option>)}</select></label>
          {currency && <label><span>{t("discovery.maxPrice")} ({currency})</span><input type="number" min="0" step="any" value={filters.maxPrice} onChange={update("maxPrice")} /></label>}
        </div>
        <label className="vhDealOnly">
          <input type="checkbox" checked={!!filters.dealsOnly}
            onChange={event => onChange({ ...filters, dealsOnly: event.target.checked })} />
          {dealLabels(language)[1]}
        </label>
        <p>{t("discovery.loadedNote")}{hasMore ? ` ${t("discovery.moreNote")}` : ""}</p>
      </div>
    </div>
  );
}
