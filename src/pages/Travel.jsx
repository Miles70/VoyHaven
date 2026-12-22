import HotelDeals from "../components/HotelDeals.jsx";
import { dealPool, rememberDeals, showcaseDeals } from "../services/hotelDeals.js";
import SmartStaySearch, { HeroPreference } from "../components/SmartStaySearch.jsx";
import { FIRST_PAGE, MORE, countryCode, dailyCities, rankShowcase, recentCity } from "../services/showcase.js";
import { findAvailableHotelPage } from "../services/availableHotelPage.js";
import { accommodationTypeIds, normalizeAccommodationType, attachAccommodationTypes } from "../../shared/accommodationTypes.js";
import accommodationTranslations from "../i18n/accommodationTranslations.js";
import HotelCatalogSearch from '../components/HotelCatalogSearch';
import { trackTravel } from '../services/analytics';
import { DestinationDiscovery, HotelDateField, HotelResultControls, TravelQuestions } from "../components/TravelDiscovery";
import { defaultHotelFilters, filterHotelResults, hotelCurrencies, hotelDisplayPhoto } from "../services/hotelDiscovery.js";
import Flights from "./Flights";
import CategoryPage from "./CategoryPage";
import VoyHavenLogo from "../components/Brand/VoyHavenLogo";
import { withHotelDistances } from "../services/hotelDistance.js";
import { getCurrentCoordinates } from "../services/geolocation.js";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  DoorOpen,
  BedDouble,
  Globe2,
  Building2,
  House,
  KeyRound,
  Palmtree,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Hotel,
  LoaderCircle,
  MapPin,
  MapPinned,
  Plane,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UsersRound,
} from "lucide-react";

import { useLanguage } from "../i18n/LanguageContext";
import {
  listHotels,
  listIndexedShowcaseHotels,
  prebookHotel,
  searchHotelRates,
  searchSmartRates,
} from "../services/hotelsApi";
import "./Travel.css";
import "./TravelHeader.css";

const services = [
  { key: "hotels", icon: Hotel },
  { key: "flights", icon: Plane },
  { key: "cars", icon: CarFront },
  { key: "activities", icon: MapPinned },
];

const stayCategories = [
  { id: "", icon: Globe2 },
  { id: "204", icon: Hotel },
  { id: "219", icon: Building2 },
  { id: "201", icon: KeyRound },
  { id: "203", icon: BedDouble },
  { id: "216", icon: DoorOpen },
  { id: "213", icon: House },
  { id: "206", icon: Palmtree },
];
const hotelSorts = ["recommended", "priceAsc", "priceDesc", "rating"];

// Replace The Marmara Antalya with a verified video hotel from the same country.
const SHOWCASE_REPLACED_HOTEL_ID = "lp3917c";
const SHOWCASE_VIDEO_REPLACEMENT = {
  hotelId: "lp77b4b",
  cityName: "Kemer",
  countryCode: "TR",
  videoUrl: "https://nuitee-static-content.s3.us-east-1.amazonaws.com/videos/lp77b4b.mp4",
};
// Reviewed videos remain candidates, without fixed positions.
const SHOWCASE_FEATURED_VIDEOS = [
  ["lp34e82", "Patong Beach", "TH"],
  ["lp42f57", "Dubai", "AE"],
  ["lp1d30e", "Las Vegas", "US"],
  ["lp1fb31", "Rio de Janeiro", "BR"],
  ["lp4c163", "Barcelona", "ES"],
  ["lpb18c9", "Patong Beach", "TH"],
  ["lp68cb3", "Dubai", "AE"],
  ["lp656bbd6b", "Las Vegas", "US"],
  ["lp1e278", "Rio de Janeiro", "BR"],
  ["lp3d2ee", "Barcelona", "ES"],
].map(([hotelId, cityName, countryCode]) => ({
  hotelId,
  cityName,
  countryCode,
  videoUrl: `https://nuitee-static-content.s3.us-east-1.amazonaws.com/videos/${hotelId}.mp4`,
}));
const SHOWCASE_REFRESH_MS = 10 * 60 * 1000;

function addDays(days, value) {
  const date = value ? new Date(`${value}T12:00:00`) : new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function money(amount, currency = "EUR") {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
}

function hotelResultsTitle(destination, hotels, language) {
  const title = [destination, hotels].join(" ").trim().replace(/\s+/gu, " ");
  // Format the heading only. Preserve the destination used for search and navigation.
  return title.replace(/(^|[\s\p{Pd},(])(\p{L})([\p{L}\p{M}]*)/gu, (_, prefix, first, rest) =>
    prefix + first.toLocaleUpperCase(language) + rest.toLocaleLowerCase(language)
  );
}

function stayNights(checkin, checkout) {
  if (!checkin || !checkout) return 0;

  const start = new Date(`${checkin}T00:00:00.000Z`);
  const end = new Date(`${checkout}T00:00:00.000Z`);
  const diff = Math.round((end.getTime() - start.getTime()) / 86400000);

  return Number.isFinite(diff) && diff > 0 ? diff : 0;
}

function stayMetaText({ adults, checkin, checkout, t }) {
  const guestCount = Math.max(Number(adults) || 1, 1);
  const nights = stayNights(checkin, checkout);
  const guestLabel = t(
    guestCount === 1
      ? "travelPage.runtime.guestSingular"
      : "travelPage.runtime.guestPlural",
  );
  const nightLabel = t(
    nights === 1
      ? "travelPage.runtime.nightSingular"
      : "travelPage.runtime.nightPlural",
  );

  return {
    guests: `${guestCount} ${guestLabel}`,
    nights: `${nights} ${nightLabel}`,
  };
}

function stayPriceLabel({ adults, checkin, checkout, t }) {
  const stay = stayMetaText({ adults, checkin, checkout, t });
  return `${stay.nights} · ${stay.guests} · ${t("travelPage.runtime.totalSalePrice")}`;
}

function findVideoUrl(value) {
  if (!value) return "";

  if (typeof value === "string") {
    return /^https?:\/\//i.test(value) && /\.(mp4|webm|mov|m3u8)(\?|$)/i.test(value)
      ? value
      : "";
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findVideoUrl(item);
      if (found) return found;
    }
    return "";
  }

  if (typeof value !== "object") return "";

  for (const [key, nested] of Object.entries(value)) {
    if (/video/i.test(key) && typeof nested === "string" && /^https?:\/\//i.test(nested)) {
      return nested;
    }
  }

  for (const nested of Object.values(value)) {
    const found = findVideoUrl(nested);
    if (found) return found;
  }

  return "";
}

function buildResults(rateResponse) {
  const hotelsById = new Map(
    (rateResponse?.hotels || []).map((hotel) => [hotel.id, hotel]),
  );

  return (rateResponse?.data || [])
    .map((hotelRate) => {
      const offers = (hotelRate.roomTypes || []).filter(
        (room) => room?.offerId && room?.suggestedSellingPrice?.amount,
      );
      const cheapest = offers.sort(
        (left, right) =>
          Number(left.suggestedSellingPrice.amount) -
          Number(right.suggestedSellingPrice.amount),
      )[0];

      if (!cheapest) return null;

      const hotelData = hotelsById.get(hotelRate.hotelId) || {};
      return {
        ...hotelData,
        main_photo: hotelDisplayPhoto(hotelRate.hotelId, hotelData.main_photo),
        hotelId: hotelRate.hotelId,
        offer: cheapest,
        offers,
        videoUrl: findVideoUrl(hotelData) || findVideoUrl(hotelRate),
      };
    })
    .filter(Boolean)
    .sort(
      (left, right) =>
        Number(left.offer.suggestedSellingPrice.amount) -
        Number(right.offer.suggestedSellingPrice.amount),
    );
}

function countryFlagImage(countryCode) {
  const code = String(countryCode || "").trim().toLowerCase();
  return /^[a-z]{2}$/.test(code)
    ? `https://flagcdn.com/40x30/${code}.png`
    : "";
}

function countryName(countryCode, language) {
  const code = String(countryCode || "").trim().toUpperCase();
  if (!code) return "";

  try {
    return new Intl.DisplayNames([language || "en"], { type: "region" }).of(code) || code;
  } catch {
    return code;
  }
}

function ShowcaseHotelMedia({ hotel, to, ariaLabel, starLabel, language }) {
  const videoRef = useRef(null);
  const [flagFailed, setFlagFailed] = useState(false);

  const playVideo = () => {
    if (!hotel.videoUrl || !videoRef.current) return;
    const playPromise = videoRef.current.play();
    if (playPromise?.catch) playPromise.catch(() => {});
  };

  const stopVideo = () => {
    if (!videoRef.current) return;
    videoRef.current.pause();
    videoRef.current.currentTime = 0;
  };

  return (
    <Link
      className={`travelHotelMedia${hotel.videoUrl ? " travelHotelMedia--video" : ""}`}
      to={to}
      state={{ hotel }}
      aria-label={ariaLabel}
      onMouseEnter={playVideo}
      onMouseLeave={stopVideo}
      onFocus={playVideo}
      onBlur={stopVideo}
    >
      {hotel.main_photo ? (
        <img src={hotel.main_photo} alt="" loading="lazy" />
      ) : (
        <Hotel size={42} aria-hidden="true" />
      )}

      {hotel.videoUrl ? (
        <>
          <video
            ref={videoRef}
            src={hotel.videoUrl}
            poster={hotel.main_photo || undefined}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
          />
        </>
      ) : null}

      <span className="travelHotelMediaOverlay" aria-hidden="true">

        <span className="travelCountryBadge">
          {!flagFailed ? (
            <img
              className="travelCountryFlag"
              onError={() => setFlagFailed(true)}
              src={countryFlagImage(hotel.showcaseCountryCode)}
              alt=""
              loading="lazy"
            />
          ) : <span>{Array.from(hotel.showcaseCountryCode, c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("")}</span>}
          <span className="travelCountryName">
            {countryName(hotel.showcaseCountryCode, language)}
          </span>
        </span>

        <span className="travelStarsBadge">{starLabel}</span>
      </span>
    </Link>
  );
}

function Travel({ hotelsOnly = false }) {
  const [homeSearchParams] = useSearchParams();
  const dealsOnly = hotelsOnly && homeSearchParams.get("deals") === "1";
  const [dealState, setDealState] = useState("idle");
  const navigate = useNavigate();
  const autoSearchStarted = useRef(false);
  const searchRequestId = useRef(0);
  const travelVideoRef = useRef(null);
  const showcaseRefreshingRef = useRef(null);
  const lastShowcaseRequest = useRef(0);
  const showcasePool = useRef(null);
  const dealRequest = useRef(null);
  const [showcaseLimit, setShowcaseLimit] = useState(FIRST_PAGE);
  const [hasMoreShowcase, setHasMoreShowcase] = useState(false);
  const [activeService, setActiveService] = useState("hotels");
  const [cityName, setCityName] = useState(
    () => homeSearchParams.get("cityName") || "",
  );
  const [checkin, setCheckin] = useState(
    () => homeSearchParams.get("checkin") || addDays(0),
  );
  const [checkout, setCheckout] = useState(
    () => homeSearchParams.get("checkout") || addDays(1, homeSearchParams.get("checkin")),
  );
  const [accommodationType, setAccommodationType] = useState(() => normalizeAccommodationType(homeSearchParams.get("hotelTypeIds")));
  const [adults, setAdults] = useState(() =>
    Math.min(Math.max(Number(homeSearchParams.get("adults")) || 2, 1), 5),
  );
  const [catalogResults, setResults] = useState([]);
  const [resultSelection, setResultSelection] = useState(null);
  const [searchSort, setSearchSort] = useState(() => hotelSorts.includes(homeSearchParams.get("sort")) ? homeSearchParams.get("sort") : "recommended");
  const [resultFilters, setResultFilters] = useState({ ...defaultHotelFilters, sort: searchSort });
  const [indexedShowcase, setIndexedShowcase] = useState([]);
  const [quotedDeals, setQuotedDeals] = useState([]);
  const [showcaseHotels, setShowcaseHotels] = useState([]);
  const [showcaseState, setShowcaseState] = useState("idle");
  const [showcaseError, setShowcaseError] = useState("");
  const [catalogOffset, setCatalogOffset] = useState(0);
  const [catalogHasMore, setHasMoreHotels] = useState(false);
  const [loadMoreState, setLoadMoreState] = useState("idle");
  const [loadMoreError, setLoadMoreError] = useState("");
  const completedSearch = useRef(null);
  const resultsRef = useRef(null);
  const scrollToNearbyResults = useRef(false);
  const [nearbyCoordinates, setNearbyCoordinates] = useState(null);
  const [nearbyRadius, setNearbyRadius] = useState(10000);
  const [locating, setLocating] = useState(false);
  const [smart, setSmart] = useState(null);
  const [searchState, setSearchState] = useState("idle");
  useEffect(() => {
    if (!["success", "error", "choosing"].includes(searchState) || !scrollToNearbyResults.current) return;
    scrollToNearbyResults.current = false;
    const frame = requestAnimationFrame(() => {
      if (searchState === "choosing") resultsRef.current?.querySelector(".travelResultDestination input")?.focus({ preventScroll: true });
      resultsRef.current?.scrollIntoView({
        behavior: smart?.hotels || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        block: "start",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [searchState, smart?.hotels]);
  const [searchError, setSearchError] = useState("");
  const [prebookState, setPrebookState] = useState("idle");
  const [prebookError, setPrebookError] = useState("");
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [prebook, setPrebook] = useState(null);
  const { t, language } = useLanguage();
  const accommodationCopy = accommodationTranslations[language];
  const activeServiceKey = "travelPage.services.hotels";
  const [preference, setPreference] = useState("");
  // Reserve space for the translated type in the provider's 180-character limit.
  const typeSuffix = !hotelsOnly && accommodationType ? `, ${accommodationCopy.types[accommodationType]}` : "";
  const preferenceLimit = 180 - typeSuffix.length;
  const preferenceTooLong = preference.trim().length > preferenceLimit;
  const results = smart ? smart.hotels || [] : catalogResults;
  const hasMoreHotels = catalogHasMore && !smart;
  const visibleResults = useMemo(() => filterHotelResults(results, resultFilters), [results, resultFilters]);
  const resultCurrencies = hotelCurrencies(results);
  const filterCurrency = resultCurrencies.length === 1 ? resultCurrencies[0] : null;

  function customerHotelError(error, fallbackKey = "travelPage.runtime.noAvailability") {
    const message = String(error?.message || "");
    if (/no availability|not available/i.test(message)) {
      return t("travelPage.runtime.noAvailability");
    }
    if (/timed out|timeout/i.test(message)) {
      return t("travelPage.runtime.serviceTimeout");
    }
    if (/could not be reached|fetch failed|network/i.test(message)) {
      return t("travelPage.runtime.serviceUnavailable");
    }
    return message || t(fallbackKey);
  }

  const minimumCheckout = useMemo(() => {
    if (!checkin) return addDays(1);
    return addDays(1, checkin);
  }, [checkin]);

  useEffect(() => {
    const video = travelVideoRef.current;
    if (!video) return undefined;

    video.defaultPlaybackRate = 0.8;
    const startPlayback = () => {
      video.playbackRate = video.defaultPlaybackRate;
      const playback = video.play();
      if (playback?.catch) playback.catch(() => {});
    };

    startPlayback();
    document.addEventListener("visibilitychange", startPlayback);
    return () => document.removeEventListener("visibilitychange", startPlayback);
  }, []);

  const runInitialSearch = useEffectEvent(() => {
    if (
      dealsOnly || homeSearchParams.get("auto") !== "1" ||
      autoSearchStarted.current
    ) {
      return;
    }

    autoSearchStarted.current = true;
    runSearch();
  });
  useEffect(() => { runInitialSearch(); }, []);

  const refreshShowcaseHotels = useEffectEvent(options => loadShowcase(options));
  useEffect(() => {
    refreshShowcaseHotels();

    const refreshShowcase = () => {
      if (document.visibilityState === "visible") {
        refreshShowcaseHotels({ silent: true });
      }
    };

    const refreshTimer = window.setInterval(
      refreshShowcase,
      SHOWCASE_REFRESH_MS,
    );

    document.addEventListener("visibilitychange", refreshShowcase);

    return () => {
      dealRequest.current = null;
      showcaseRefreshingRef.current = null;
      window.clearInterval(refreshTimer);
      document.removeEventListener("visibilitychange", refreshShowcase);
    };
  }, [checkin, checkout, adults, dealsOnly]);

  async function loadDeals(request, excluded) {
    dealRequest.current = request;
    setDealState("loading");
    try {
      const pool = await dealPool(listHotels, excluded, Date.now());
      if (dealRequest.current !== request) return;
      const hotelIds = [...pool.keys()];
      const response = hotelIds.length
        ? await searchHotelRates({ hotelIds, checkin, checkout, adults, maxRatesPerHotel: 5 })
        : null;
      if (dealRequest.current !== request) return;
      const matches = buildResults(response).filter(h => pool.has(h.hotelId)).map(h => {
        const meta = pool.get(h.hotelId);
        return { ...h, name: h.name || meta.name, main_photo: h.main_photo || meta.mainPhoto,
          showcaseCheckin: checkin, showcaseCheckout: checkout, showcaseAdults: adults,
          showcaseCountryCode: countryCode(h.country_code, h.countryCode, h.country, meta.countryCode),
          showcaseCity: h.city_name || h.cityName || meta.cityName };
      }).filter(h => h.name && h.showcaseCountryCode && h.showcaseCity);
      const deals = showcaseDeals(matches);
      rememberDeals(deals);
      setQuotedDeals(deals);
      setDealState("success");
    } catch {
      if (dealRequest.current !== request) return;
      setQuotedDeals([]);
      setDealState("error");
    }
  }

  async function loadShowcase({ silent = false, more = false } = {}) {
    if (showcaseRefreshingRef.current) return;
    if (silent && Date.now() - lastShowcaseRequest.current < SHOWCASE_REFRESH_MS) return;
    const target = more ? showcaseLimit + MORE : silent ? showcaseLimit : FIRST_PAGE;
    if (!more) lastShowcaseRequest.current = Date.now();
    if (!silent && !more) {
      setShowcaseLimit(FIRST_PAGE);
      setShowcaseHotels([]);
      setQuotedDeals([]);
      setHasMoreShowcase(false);
      showcasePool.current = null;
    }
    if (!checkin || !checkout || checkout <= checkin) {
      setShowcaseState("idle");
      return;
    }
    const request = {};
    showcaseRefreshingRef.current = request;
    const active = () => showcaseRefreshingRef.current === request;
    setShowcaseState("loading");
    setShowcaseError("");
    try {
      const previous = more ? showcasePool.current : null;
      let pool = previous && {
        ...previous, cities: [...previous.cities], checked: new Set(previous.checked),
        candidates: new Map(previous.candidates), ranked: [...previous.ranked],
      };
      if (!pool) {
        const index = await listIndexedShowcaseHotels(80);
        if (!active()) return;
        const excluded = new Set([SHOWCASE_REPLACED_HOTEL_ID, ...(index.excludedHotelIds || [])]);
        if (!hotelsOnly || dealsOnly) void loadDeals(request, excluded);
        const candidates = new Map();
        for (const item of index.hotels || []) {
          if (item.hotelId && !excluded.has(item.hotelId)) candidates.set(item.hotelId, item);
        }
        const preview = [...candidates.values()].map(item => ({
          hotelId: item.hotelId, name: item.name, stars: Number(item.stars),
          videoUrl: item.videoUrl, main_photo: hotelDisplayPhoto(item.hotelId, item.mainPhoto),
          showcaseCity: item.cityName, showcaseCountryCode: countryCode(item.countryCode),
        })).filter(h => h.showcaseCountryCode && h.stars >= 3 && h.stars <= 5);
        setIndexedShowcase(preview);
        for (const item of [SHOWCASE_VIDEO_REPLACEMENT, ...SHOWCASE_FEATURED_VIDEOS]) {
          if (!excluded.has(item.hotelId)) candidates.set(item.hotelId, { ...candidates.get(item.hotelId), ...item });
        }
        const now = Date.now();
        const preference = recentCity();
        pool = {
          excluded, candidates, now, preference, popular: index.popularCities,
          cities: dailyCities(Math.floor(now / 86400000), preference),
          checked: new Set(), ranked: [], first: true,
        };
      }
      // Fetch city catalogs together, then quote a single batch of at most 200 IDs.
      // Later pages consume the existing pool first so earlier cards never move.
      let failed;
      while (pool.ranked.length < target && pool.cities.length) {
        const cities = pool.cities.splice(0, 3);
        const catalogs = await Promise.allSettled(cities.map(([cityName, code]) =>
          listHotels({ cityName, countryCode: code, limit: 100, offset: 0 })));
        if (!active()) return;
        const ids = pool.first ? [...pool.candidates.keys()].slice(0, 95) : [];
        const perCity = pool.first ? 35 : 65;
        const indexedIds = new Set(ids);
        pool.first = false;
        catalogs.forEach((result, i) => {
          if (result.status === "rejected") { failed = result.reason; return; }
          const [cityName, code] = cities[i];
          const catalog = result.value;
          const details = new Map((Array.isArray(catalog.data) ? catalog.data : []).map(h => [h.id, h]));
          const raw = catalog.hotelIds;
          const catalogIds = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : [...details.keys()];
          const available = [...new Set(catalogIds)].filter(id => id && !pool.excluded.has(id) && !pool.candidates.has(id));
          const offset = available.length ? Math.floor(pool.now / 86400000) % available.length : 0;
          for (const id of [...available.slice(offset), ...available.slice(0, offset)].slice(0, perCity)) {
            const entry = details.get(id);
            pool.candidates.set(id, { cityName, countryCode: code, mainPhoto: entry?.main_photo, stars: entry?.stars, name: entry?.name });
            ids.push(id);
          }
        });
        if (!ids.length) continue;
        const rates = await searchHotelRates({ hotelIds: ids, checkin, checkout, adults });
        if (!active()) return;
        const batch = [];
        for (const hotel of buildResults(rates)) {
          const meta = pool.candidates.get(hotel.hotelId);
          if (!meta || pool.checked.has(hotel.hotelId)) continue;
          const stars = Number(hotel.stars ?? meta.stars);
          const code = countryCode(hotel.countryCode, hotel.country_code, hotel.country, meta.countryCode);
          if (!code || !(stars >= 3 && stars <= 5) || !(hotel.name || meta.name)) continue;
          pool.checked.add(hotel.hotelId);
          batch.push({
            ...hotel, stars, indexed: indexedIds.has(hotel.hotelId), name: hotel.name || meta.name,
            main_photo: hotelDisplayPhoto(hotel.hotelId, hotel.hotelId === "lp22e91"
              ? "https://static.cupid.travel/hotels/527859140.jpg" : (meta.mainPhoto || hotel.main_photo || "")),
            videoUrl: meta.videoUrl || hotel.videoUrl || "",
            showcaseCity: hotel.city_name || meta.cityName, showcaseCountryCode: code,
            showcaseCheckin: checkin, showcaseCheckout: checkout, showcaseAdults: adults,
          });
        }
        if (!hotelsOnly || dealsOnly) rememberDeals(showcaseDeals(batch));
        pool.ranked.push(...rankShowcase(batch, pool.now, pool.preference, pool.popular));
        if (!silent && !more && pool.ranked.length && pool.ranked.length < target) setShowcaseHotels([...pool.ranked]);
      }
      if (pool.ranked.length < target && failed && (more || !pool.ranked.length)) throw failed;
      setShowcaseHotels(pool.ranked);
      showcasePool.current = pool;
      setShowcaseLimit(target);
      setHasMoreShowcase(pool.ranked.length > target || pool.cities.length > 0);
      setShowcaseState("success");
    } catch (error) {
      if (active()) {
        setShowcaseState("error");
        setShowcaseError(customerHotelError(error, "travelPage.runtime.serviceUnavailable"));
      }
    } finally {
      if (active()) showcaseRefreshingRef.current = null;
    }
  }

  // The AI endpoint accepts a natural-language type, not a hotelTypeIds filter.
  function heroQuery() {
    const query = preference.trim();
    return query ? query + typeSuffix : "";
  }

  async function runSearch(locationOverride, { hotelType = accommodationType, fromCategory = false, smartQuery = "" } = {}) {
    let location = { ...(locationOverride || (nearbyCoordinates
      ? { ...nearbyCoordinates, radius: nearbyRadius }
      : { destination: cityName.trim() })), hotelTypeIds: hotelType || undefined };
    // Discovery cards already carry a catalog city/country. Keep that exact scope
    // when dates/type change, but discard it when the destination text changes.
    const knownCountry = homeSearchParams.get("countryCode") || "";
    if (location.destination === homeSearchParams.get("cityName") && /^[A-Z]{2}$/.test(knownCountry)) {
      location = { countryCode: knownCountry, cityName: location.destination, hotelTypeIds: location.hotelTypeIds };
    }

    if (activeService !== "hotels" && !fromCategory) {
      setSearchError(t("travelPage.runtime.comingSoon"));
      return;
    }

    if ((!smartQuery && location.latitude === undefined && !location.destination && !location.cityName && !location.placeId) || !checkin || !checkout || checkout <= checkin) {
      setSearchError(t("travelPage.runtime.invalidSearch"));
      return;
    }

    trackTravel('hotel_search', { destination: location.destination || location.cityName || (smartQuery ? 'AI' : 'Konum yakını'), checkin, checkout, adults });
    const requestId = ++searchRequestId.current;
    setSmart(null);
    completedSearch.current = null;
    setResultSelection({ ...location, checkin, checkout, adults });
    scrollToNearbyResults.current = !!smartQuery || location.latitude !== undefined || fromCategory || homeSearchParams.get("auto") === "1";
    setLoadMoreState("idle");
    setSearchState("loading");
    setSearchError("");
    setResults([]);
    setCatalogOffset(0);
    setHasMoreHotels(false);
    setLoadMoreError("");
    setPrebook(null);
    setSelectedHotel(null);

    try {
      if (smartQuery) {
        // A natural-language search must not depend on the first catalog page.
        const selection = { ...location, checkin, checkout, adults, directAI: true };
        setResultFilters({ ...defaultHotelFilters, sort: searchSort });
        const rates = await searchSmartRates(selection, smartQuery);
        if (requestId !== searchRequestId.current) return;
        const hotels = smartMatches(rates);
        if (!hotels.length) throw new Error(t("stayDiscovery.empty"));
        completedSearch.current = selection;
        setResultSelection(selection);
        setSmart({ hotels, query: smartQuery, budgetReference: rates.budgetReference });
        setSearchState("success");
        return;
      }
      const { catalog, rates, nextOffset, hasMore } = await findAvailableHotelPage({
        location, listCatalog: listHotels,
        readRates: hotelIds => searchHotelRates({ hotelIds, checkin, checkout, adults }),
        hasOffers: response => buildResults(response).length > 0,
      });
      if (requestId !== searchRequestId.current) return;
      const availableHotels = withHotelDistances(attachAccommodationTypes(buildResults(rates), catalog), catalog, location);
      if (!availableHotels.length && !hasMore) throw new Error(t("stayDiscovery.empty"));

      completedSearch.current = { ...location, ...catalog.location, checkin, checkout, adults };
      setResultSelection(completedSearch.current);
      if (availableHotels.length && location.latitude === undefined) recentCity(catalog.location?.cityName || availableHotels[0].city_name);
      setResults(availableHotels);
      setCatalogOffset(nextOffset);
      setHasMoreHotels(hasMore);
      setSearchState("success");
    } catch (error) {
      if (requestId !== searchRequestId.current) return;
      setSearchState("error");
      setSearchError(smartQuery && error.message !== t("stayDiscovery.empty") ? t("travelPage.runtime.serviceUnavailable") : customerHotelError(error));
    }
  }

  async function handleNearbySearch() {
    if (preferenceTooLong) {
      document.getElementById("heroPreference")?.focus();
      return;
    }
    if (searchState === "loading" || locating) return;
    if (!checkin || !checkout || checkout <= checkin) {
      setSearchError(t("travelPage.runtime.invalidSearch"));
      return;
    }
    if (!window.isSecureContext) {
      setSearchError(t("travelPage.nearby.insecure"));
      return;
    }
    if (!navigator.geolocation) {
      setSearchError(t("travelPage.nearby.unsupported"));
      return;
    }
    setLocating(true);
    setSearchError("");
    try {
      const coordinates = await getCurrentCoordinates();
      setNearbyCoordinates(coordinates);
      await runSearch({ ...coordinates, radius: nearbyRadius }, { smartQuery: heroQuery() });
    } catch (error) {
      const key = error.code === 1 ? "denied" : error.code === 3 ? "timeout" : "unavailable";
      setSearchError(t(`travelPage.nearby.${key}`));
    } finally {
      setLocating(false);
    }
  }

  function handleSearch(event) {
    event.preventDefault();
    if (preferenceTooLong || (!hotelsOnly && !preference.trim() && !nearbyCoordinates)) {
      document.getElementById("heroPreference")?.focus();
      return;
    }
    if (preference.trim()) {
      runSearch(hotelsOnly || nearbyCoordinates ? undefined : {}, { smartQuery: heroQuery(), hotelType: "" });
      return;
    }
    runSearch();
  }

  function hotelStay(hotel) {
    return { checkin: hotel.showcaseCheckin || resultSelection?.checkin || checkin, checkout: hotel.showcaseCheckout || resultSelection?.checkout || checkout, adults: hotel.showcaseAdults || resultSelection?.adults || adults };
  }
  function hotelDetailsUrl(hotel) {
    const query = new URLSearchParams(hotelStay(hotel));
    return `/travel/hotels/${encodeURIComponent(hotel.hotelId)}?${query.toString()}`;
  }

  function smartMatches(rates) {
    const matches = buildResults(rates).filter(h => h.name && h.hotelId);
    return [...new Map(matches.map(h => [h.hotelId, h])).values()];
  }

  async function refineStay(query) {
    const selection = completedSearch.current;
    if (!selection || smart?.pending) return;
    setSmart({ pending: true, query });
    setSelectedHotel(null);
    setPrebook(null);
    setLoadMoreError("");
    try {
      const rates = await searchSmartRates(selection, query);
      if (completedSearch.current !== selection) return;
      const hotels = smartMatches(rates);
      setSmart(hotels.length ? { hotels, query, budgetReference: rates.budgetReference } : { error: "empty", query, budgetReference: rates.budgetReference });
    } catch {
      if (completedSearch.current === selection) setSmart({ error: "failed", query });
    }
  }

  async function handleLoadMore() {
    if (loadMoreState === "loading" || !hasMoreHotels) return;

    const selection = completedSearch.current;
    if (!selection) return;
    setLoadMoreState("loading");
    setLoadMoreError("");

    try {
      const { catalog, rates, nextOffset, hasMore } = await findAvailableHotelPage({
        location: selection, offset: catalogOffset, listCatalog: listHotels,
        readRates: hotelIds => searchHotelRates({ hotelIds, checkin: selection.checkin, checkout: selection.checkout, adults: selection.adults }),
        hasOffers: response => buildResults(response).length > 0,
      });
      if (completedSearch.current !== selection) return;
      const nextHotels = withHotelDistances(attachAccommodationTypes(buildResults(rates), catalog), catalog, selection);

      setResults((current) => {
        const knownIds = new Set(current.map((hotel) => hotel.hotelId));
        return [
          ...current,
          ...nextHotels.filter((hotel) => !knownIds.has(hotel.hotelId)),
        ];
      });
      setCatalogOffset(nextOffset);
      setHasMoreHotels(hasMore);
      setLoadMoreState("success");
    } catch (error) {
      if (completedSearch.current !== selection) return;
      setLoadMoreState("error");
      setLoadMoreError(customerHotelError(error, "travelPage.runtime.loadMoreFailed"));
    }
  }

  async function handlePrebook(hotel) {
    const stay = hotelStay(hotel);
    trackTravel('hotel_select', { hotelId: hotel.hotelId, hotelName: hotel.name, ...stay });
    setSelectedHotel(hotel);
    setPrebook(null);
    setPrebookError("");
    setPrebookState("loading");

    const offers = hotel.offers?.length ? hotel.offers : [hotel.offer];
    let lastAvailabilityError = null;

    for (const offer of offers) {
      try {
        const response = await prebookHotel(offer.offerId, { total: offer.suggestedSellingPrice.amount, currency: offer.suggestedSellingPrice.currency, conditions: offer.conditions });
        navigate("/travel/checkout", {
          state: {
            hotel: { ...hotel, offer },
            offer,
            prebook: response.data,
            ...stay,
          },
        });
        return;
      } catch (error) {
        const isAvailabilityError = /no availability|not available/i.test(
          error.message,
        );

        if (!isAvailabilityError) {
          setPrebookState("error");
          setPrebookError(error.message);
          return;
        }

        lastAvailabilityError = error;
      }
    }

    setPrebookState("error");
    setPrebookError(
      lastAvailabilityError
        ? t("travelPage.runtime.soldOut")
        : t("travelPage.runtime.offerUnavailable"),
    );
  }

  const currentShowcase = showcaseHotels.filter(hotel => hotel.showcaseCheckin === checkin && hotel.showcaseCheckout === checkout && hotel.showcaseAdults === adults);
  const showcaseCards = currentShowcase.length ? currentShowcase.slice(0, showcaseLimit) : indexedShowcase.slice(0, FIRST_PAGE).map(hotel => ({
    ...hotel, showcaseCheckin: checkin, showcaseCheckout: checkout, showcaseAdults: adults,
  }));

  const deals = (!hotelsOnly || dealsOnly) && <HotelDeals
        expanded={dealsOnly} language={language}
        allUrl={`/hotels?${new URLSearchParams({ deals: "1", checkin, checkout, adults: String(adults), lang: language })}`}
        homeUrl={`/?${new URLSearchParams({ checkin, checkout, adults: String(adults), lang: language })}`}
        statusText={t(dealState === "loading" || showcaseState === "loading" ? "travelPage.runtime.searching"
          : dealState === "error" || showcaseState === "error" ? "travelPage.runtime.serviceUnavailable" : "travelPage.runtime.noAvailability")}
        hotels={[...quotedDeals.filter(h => h.showcaseCheckin === checkin &&
        h.showcaseCheckout === checkout && h.showcaseAdults === adults), ...currentShowcase]} detailsUrl={hotelDetailsUrl}
        locationText={h => <>
          <img alt="" width="20" height="15" loading="lazy" src={countryFlagImage(h.showcaseCountryCode)} /> {h.showcaseCity} · {countryName(h.showcaseCountryCode, language)}
        </>}
        stayText={h => stayPriceLabel({ ...hotelStay(h), t })} />;

  if (dealsOnly) return <main className="travelPage">{deals}</main>;

  return (
    <main className="travelPage">
      <section className="travelHero">
        <video
          ref={travelVideoRef}
          className="travelHeroVideo"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onCanPlay={(event) => event.currentTarget.play().catch(() => {})}
          poster="/images/voyhaven-travel-beach-poster.webp"
          aria-hidden="true"
          tabIndex={-1}
        >
          <source src="/images/voyhaven-travel-beach.mp4" type="video/mp4" />
        </video>

        <div className="travelHeroGlow travelHeroGlow--one" />
        <div className="travelHeroGlow travelHeroGlow--two" />

        <div className="travelContainer travelHeroContent">
          <WaveGlass />
          <div className="travelMobileIntro" lang={language}>
            <h1 className="travelMobileSlogan">
              {t("brand.mobileSlogan")} <span>{t("brand.mobileAccent")}</span>
            </h1>
            <p>{t("brand.mobileDescription")}</p>
          </div>
          <div className="travelIntro">
            <div className="travelBrandBlock">
              <div>
                <VoyHavenLogo className="heroVoyHavenLogo" />
                <small>{t("travelPage.onlineTravelAgency")}</small>
              </div>
            </div>

            <span className="travelPill">
              <Sparkles size={15} />
              {t("travelPage.pill")}
            </span>

            <h1>
              {hotelsOnly ? t("travelPage.services.hotels.title") : <>{t("travelPage.heroTitle")} <span>{t("travelPage.heroAccent")}</span></>}
            </h1>

            <p>{t("travelPage.heroText")}</p>

            <div className="travelTrustRow">
              <span>
                <ShieldCheck size={17} /> {t("travelPage.trustSecure")}
              </span>
            </div>
            <HotelCatalogSearch />
          </div>

          <div className="travelSearchShell">
            <div
              className="travelServiceTabs"
              role="tablist"
              aria-label={t("travelPage.servicesLabel")}
            >
              {services.map(({ key, icon: Icon }) => (
                <button
                  type="button"
                  key={key}
                  role="tab"
                  id={`service-tab-${key}`}
                  aria-controls={`service-panel-${key}`}
                  tabIndex={activeService === key ? 0 : -1}
                  onKeyDown={(event) => {
                    const index = services.findIndex((service) => service.key === key);
                    const next = event.key === "ArrowRight" ? (index + 1) % services.length : event.key === "ArrowLeft" ? (index + services.length - 1) % services.length : event.key === "Home" ? 0 : event.key === "End" ? services.length - 1 : null;
                    if (next === null) return;
                    event.preventDefault(); trackTravel('category_select', { category: services[next].key }); setActiveService(services[next].key);
                    document.getElementById(`service-tab-${services[next].key}`)?.focus();
                  }}
                  aria-selected={activeService === key}
                  className={activeService === key ? "active" : ""}
                  onClick={() => {
                    trackTravel('category_select', { category: key });
                    setActiveService(key);
                    setSearchError("");
                  }}
                >
                  <Icon size={18} />
                  <span>{t(`travelPage.services.${key}.label`)}</span>
                </button>
              ))}
            </div>

            <div role="tabpanel" id="service-panel-hotels" aria-labelledby="service-tab-hotels" hidden={activeService !== "hotels"}>
            <form className="travelSearchCard" onSubmit={handleSearch}>
              <div className="travelSearchHeading">
                <span>{t(`${activeServiceKey}.eyebrow`)}</span>
                <h2>{t(`${activeServiceKey}.title`)}</h2>
              </div>

              {activeService === "hotels" && (
                <div className="travelNearbyControls">
                  <button type="button" className="travelNearbyButton" onClick={handleNearbySearch}
                    disabled={searchState === "loading" || locating}>
                    {locating ? <LoaderCircle className="travelSpin" size={18} /> : <MapPinned size={18} />}
                    {t(locating ? "travelPage.nearby.locating" : "travelPage.nearby.button")}
                  </button>
                  <label>
                    <span>{t("travelPage.nearby.radius")}</span>
                    <select value={nearbyRadius} disabled={searchState === "loading" || locating}
                      onChange={(event) => setNearbyRadius(Number(event.target.value))}>
                      {[5000, 10000, 25000, 50000].map((radius) => (
                        <option key={radius} value={radius}>{radius / 1000} km</option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
              <div className={hotelsOnly ? "travelSearchGrid" : "travelSearchGrid homeAiGrid"}>
                {hotelsOnly && (
                  <label className="travelField travelField--wide">
                    <span>{t(`${activeServiceKey}.locationLabel`)}</span>
                    <div>
                      <MapPin size={18} />
                      <input
                        type="text"
                        value={nearbyCoordinates ? t("travelPage.nearby.title") : cityName}
                        onChange={(event) => { setNearbyCoordinates(null); setCityName(event.target.value); }}
                        placeholder={t(`${activeServiceKey}.locationPlaceholder`)}
                        disabled={searchState === "loading" || locating}
                      />
                    </div>
                  </label>
                )}

                <HeroPreference language={language} maxLength={preferenceLimit} value={preference} busy={searchState === "loading" && !!preference.trim()}
                  disabled={searchState === "loading" || locating}
                  onChange={value => {
                    setPreference(value);
                    if (!hotelsOnly) {
                      setNearbyCoordinates(null);
                      setCityName("");
                    } else if (value.trim()) setAccommodationType("");
                  }} />

                <label className="travelField travelField--wide">
                  <span id="travel-accommodation-label">{accommodationCopy.label}</span>
                  <div>
                    <Hotel size={18} aria-hidden="true" />
                    <select aria-labelledby="travel-accommodation-label" value={accommodationType} onChange={event => { setAccommodationType(event.target.value); if (hotelsOnly && event.target.value) setPreference(""); }} disabled={searchState === "loading" || locating}>
                      <option value="">{accommodationCopy.all}</option>
                      {accommodationTypeIds.map(id => <option key={id} value={id}>{accommodationCopy.types[id]}</option>)}
                    </select>
                  </div>
                </label>

                <label className="travelField travelField--wide">
                  <span>{t("discovery.sort")}</span>
                  <div>
                    <ArrowRight size={18} aria-hidden="true" />
                    <select value={searchSort} onChange={event => { const sort = event.target.value; setSearchSort(sort); setResultFilters(current => ({ ...current, sort })); }} disabled={searchState === "loading" || locating}>
                      {hotelSorts.map(sort => <option key={sort} value={sort}>{t(`discovery.${sort === "recommended" ? "defaultOrder" : sort}`)}</option>)}
                    </select>
                  </div>
                </label>

                <HotelDateField
                  hero
                  value={checkin}
                  min={addDays(0)}
                  onChange={value => {
                    setCheckin(value);
                    if (checkout <= value) setCheckout("");
                  }}
                  disabled={searchState === "loading" || locating}
                />
                <HotelDateField
                  hero
                  departure
                  value={checkout}
                  min={minimumCheckout}
                  onChange={setCheckout}
                  disabled={searchState === "loading" || locating}
                />

                <label className="travelField">
                  <span>{t("travelPage.search.guests")}</span>
                  <div>
                    <UsersRound size={18} />
                    <select
                      value={adults}
                      onChange={(event) => setAdults(Number(event.target.value))}
                      disabled={searchState === "loading" || locating}
                    >
                      <option value="1">{t("travelPage.search.people1")}</option>
                      <option value="2">{t("travelPage.search.people2")}</option>
                      <option value="3">{t("travelPage.search.people3")}</option>
                      <option value="4">{t("travelPage.search.people4")}</option>
                      <option value="5">{t("travelPage.search.people5")}</option>
                    </select>
                  </div>
                </label>

                <button
                  className="travelSearchButton"
                  type="submit"
                  disabled={searchState === "loading" || locating}
                >
                  {searchState === "loading" ? (
                    <LoaderCircle className="travelSpin" size={19} />
                  ) : (
                    <Search size={19} />
                  )}
                  {searchState === "loading"
                    ? t("travelPage.runtime.searching")
                    : t(`${activeServiceKey}.button`)}
                </button>
              </div>

              {searchError && (
                <p className="travelSearchMessage travelSearchMessage--error">
                  <AlertCircle size={16} />
                  {searchError}
                </p>
              )}

              <p className="travelPrototypeNote">
                {t("travelPage.runtime.liveNote")}
              </p>
            </form>
            </div>
            <>
              <div role="tabpanel" id="service-panel-flights" aria-labelledby="service-tab-flights" hidden={activeService !== "flights"}><Flights embedded /></div>
              { ["cars", "activities"].map((category) => <div key={category} role="tabpanel" id={`service-panel-${category}`} aria-labelledby={`service-tab-${category}`} hidden={activeService !== category}><CategoryPage category={category} embedded /></div>) }
            </>
          </div>
        </div>
      </section>

      <section className="travelContainer travelNetwork" aria-labelledby="travel-network-title">
        <div className="travelNetworkStat">
          <span className="travelNetworkIcon"><Globe2 size={28} aria-hidden="true" /></span>
          <strong dir="ltr">{new Intl.NumberFormat(language).format(2_000_000)}+</strong>
          <span>{t("network.title")}</span>
        </div>
        <div className="travelNetworkCopy">
          <span className="travelNetworkEyebrow">VoyHaven · {t("network.eyebrow")}</span>
          <h2 id="travel-network-title">{t("network.description")}</h2>
          <p>{t("network.availability")}</p>
        </div>
      </section>

      <section className="travelContainer travelStayDiscovery" aria-labelledby="travel-stay-title">
        <div className="travelStayHeading">
          <h2 id="travel-stay-title">{t("stayDiscovery.title")}</h2>
          <p>{t("stayDiscovery.description")}</p>
        </div>
        <div className="travelStayCategories" role="group" aria-labelledby="travel-stay-title">
          {stayCategories.map(({ id, icon: Icon }) => (
            <button key={id || "all"} type="button" aria-pressed={accommodationType === id}
              aria-label={id ? undefined : accommodationCopy.all}
              disabled={searchState === "loading" || locating}
              onClick={() => {
                setPreference("");
                setAccommodationType(id);
                setActiveService("hotels");
                setSearchError("");
                if ((!nearbyCoordinates && !cityName.trim()) || !checkin || !checkout || checkout <= checkin) {
                  scrollToNearbyResults.current = true;
                  setResults([]);
                  setSmart(null);
                  completedSearch.current = null;
                  setResultSelection(null);
                  setHasMoreHotels(false);
                  setSearchState("choosing");
                  return;
                }
                runSearch(undefined, { hotelType: id, fromCategory: true });
              }}>
              <span><Icon size={26} aria-hidden="true" /></span>
              <strong>{id ? accommodationCopy.types[id] : accommodationCopy.allShort}</strong>
              <ArrowRight size={16} className="travelStayArrow" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      {activeService === "hotels" && (results.length > 0 || ["success", "error", "choosing"].includes(searchState)) && (
        <section ref={resultsRef} className="travelHotelResults" aria-live="polite">
          <div className="travelContainer">
            <div className="travelResultsHeading">
              <div>
                <span>{t("travelPage.runtime.liveAvailability")}</span>
                <h2>{searchState === "choosing" ? t("stayDiscovery.title") : resultSelection?.latitude !== undefined ? `${t("travelPage.nearby.title")} · ${resultSelection.radius / 1000} km` : hotelResultsTitle(resultSelection?.destination || cityName, t("travelPage.runtime.hotels"), language)}</h2>
              </div>
              <p>{smart?.hotels && <strong className="vhAiResult">✦ AI · </strong>}{results.length} {t("travelPage.runtime.resultsSuffix")}</p>
            </div>

            <HotelResultControls filters={resultFilters} onChange={filters => { setResultFilters(filters); setSearchSort(filters.sort); }} destination={nearbyCoordinates ? "" : cityName} nearby={Boolean(nearbyCoordinates)}
            onDestinationChange={value => { setNearbyCoordinates(null); setCityName(value); }}
            onDestinationSearch={() => runSearch(undefined, { fromCategory: true, smartQuery: smart?.query || "" })} checkin={checkin} checkout={checkout} minimumCheckin={addDays(0)} minimumCheckout={minimumCheckout}
            adults={adults} onAdultsChange={setAdults}
            onCheckinChange={value => { setCheckin(value); if (checkout <= value) setCheckout(""); }} onCheckoutChange={setCheckout}
            currency={filterCurrency || (results.length === 0 ? "USD" : null)} visibleCount={visibleResults.length} loadedCount={results.length} hasMore={hasMoreHotels} />
            {searchState === "success" && !resultSelection?.hotelTypeIds &&
              (smart?.hotels || smart?.error || resultSelection?.latitude !== undefined || (resultSelection?.countryCode && resultSelection.cityName)) && (
              <SmartStaySearch language={language} state={smart} onSearch={refineStay}
                disabled={loadMoreState === "loading" || prebookState === "loading" ||
                  checkin !== resultSelection.checkin || checkout !== resultSelection.checkout ||
                  adults !== resultSelection.adults || (resultSelection.latitude !== undefined
                    ? !nearbyCoordinates : cityName.trim() !== (resultSelection.destination || resultSelection.cityName))}
                onClear={() => {
                  setPreference(""); setSmart(null); setSelectedHotel(null); setPrebook(null);
                  if (resultSelection.directAI) {
                    if (cityName.trim() || nearbyCoordinates) runSearch(undefined, { fromCategory: true });
                    else {
                      completedSearch.current = null;
                      setResultSelection(null);
                      setSearchState("idle");
                      document.getElementById("heroPreference")?.focus();
                    }
                  }
                }} />
            )}
            {smart?.budgetReference && <p role="status" className="travelFilterEmpty">
              {money(smart.budgetReference.amount, smart.budgetReference.currency)} ≈ {money(smart.budgetReference.approximateAmount, smart.budgetReference.approximateCurrency)} · ECB {smart.budgetReference.date}
            </p>}
            {!visibleResults.length && <p className="travelFilterEmpty" role="status">{searchState === "choosing" ? t("stayDiscovery.description") : searchState === "error" ? searchError : t("discovery.empty")}</p>}
            <div className="travelHotelGrid">
              {visibleResults.map((hotel) => (
                <article className="travelHotelCard" key={hotel.hotelId}>
                  <Link
                    className="travelHotelMedia"
                    to={hotelDetailsUrl(hotel)}
                    state={{ hotel }}
                    aria-label={`${hotel.name || t("travelPage.runtime.hotelFallback")} ${t("travelPage.runtime.detailsAria")}`}
                  >
                    {hotel.main_photo ? (
                      <img src={hotel.main_photo} alt="" loading="lazy" />
                    ) : (
                      <Hotel size={42} aria-hidden="true" />
                    )}
                    {hotel.stars ? <span>{hotel.stars} {t("travelPage.runtime.stars")}</span> : null}
                  </Link>

                  <div className="travelHotelBody">
                    <div className="travelHotelRating">
                      <Star size={15} fill="currentColor" />
                      <strong>{hotel.rating || t("travelPage.runtime.newRating")}</strong>
                      {hotel.review_count ? <span>{hotel.review_count} {t("travelPage.runtime.reviews")}</span> : null}
                    </div>
                    {accommodationCopy.types[hotel.hotelTypeId] && <span className="travelAccommodationBadge">{accommodationCopy.types[hotel.hotelTypeId]}</span>}
                    <h3>
                      <Link to={hotelDetailsUrl(hotel)} state={{ hotel }}>
                        {hotel.name || t("travelPage.runtime.hotelFallback")}
                      </Link>
                    </h3>
                    <p>
                      <MapPin size={15} />
                      {hotel.address || hotel.city_name || cityName}
                    </p>
                    {Number.isFinite(hotel.distanceKm) && (
                      <div className="travelHotelDistance">
                        <MapPinned size={16} aria-hidden="true" />
                        <span>{t("travelPage.nearby.distance")} <strong>{new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(hotel.distanceKm)} km</strong>
                          <small>{t("travelPage.nearby.straightLine")}</small>
                        </span>
                      </div>
                    )}
                    <div className="travelRoomLine">
                      <BedDouble size={17} />
                      <span>{hotel.offer?.rates?.[0]?.name || t("travelPage.runtime.roomFallback")}</span>
                    </div>
                    <div className="travelStayMeta">
                      <span>
                        <UsersRound size={15} />
                        {stayMetaText({ ...resultSelection, t }).guests}
                      </span>
                      <span>
                        <CalendarDays size={15} />
                        {stayMetaText({ ...resultSelection, t }).nights}
                      </span>
                    </div>
                    <div className="travelHotelPrice">
                      <span>{stayPriceLabel({ ...resultSelection, t })}</span>
                      <div>
                        {hotel.offer.promotion && <span className="vhSavings">
                          <del>{money(hotel.offer.promotion.original, hotel.offer.suggestedSellingPrice.currency)}</del>
                          <b dir="ltr">−{hotel.offer.promotion.percent}%</b>
                        </span>}
                      <strong>
                        {money(
                          hotel.offer.suggestedSellingPrice.amount,
                          hotel.offer.suggestedSellingPrice.currency,
                        )}
                      </strong>
                      </div>
                    </div>
                    <Link
                      className="travelHotelDetailsLink"
                      to={hotelDetailsUrl(hotel)}
                      state={{ hotel }}
                    >
                      {t("travelPage.runtime.viewDetails")} <ArrowRight size={16} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handlePrebook(hotel)}
                      disabled={
                        selectedHotel?.hotelId === hotel.hotelId &&
                        prebookState === "loading"
                      }
                    >
                      {selectedHotel?.hotelId === hotel.hotelId &&
                      prebookState === "loading" ? (
                        <>
                          <LoaderCircle className="travelSpin" size={17} />
                          {t("travelPage.runtime.preparingBooking")}
                        </>
                      ) : (
                        <>
                          {t("travelPage.runtime.book")} <ArrowRight size={17} />
                        </>
                      )}
                    </button>

                    {selectedHotel?.hotelId === hotel.hotelId && (
                      <div className="travelCardPrebook" aria-live="polite">
                        {prebookState === "loading" && (
                          <p className="travelPrebookStatus">
                            <LoaderCircle className="travelSpin" size={18} />
                            {t("travelPage.runtime.checking")}
                          </p>
                        )}

                        {prebookState === "error" && (
                          <p className="travelPrebookStatus travelPrebookStatus--error">
                            <AlertCircle size={18} />
                            {prebookError}
                          </p>
                        )}

                        {prebookState === "success" && prebook?.data && (
                          <div className="travelPrebookSuccess">
                            <CheckCircle2 size={22} />
                            <div>
                              <strong>{t("travelPage.runtime.bookingReady")}</strong>
                              <span>
                                {money(
                                  prebook.data.sellingPriceToUser,
                                  prebook.data.currency,
                                )}
                                {" · "}
                                {stayPriceLabel({ ...resultSelection, t })}
                              </span>
                            </div>
                            <Link
                              to="/travel/checkout"
                              state={{
                                hotel: selectedHotel,
                                offer: selectedHotel.offer,
                                prebook: prebook.data,
                                ...hotelStay(selectedHotel),
                              }}
                              title={t("travelPage.runtime.continueTitle")}
                            >
                              {t("travelPage.runtime.continueBooking")}
                            </Link>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {loadMoreError && (
              <p className="travelSearchMessage travelSearchMessage--error travelLoadMoreError">
                <AlertCircle size={16} />
                {loadMoreError}
              </p>
            )}

            {hasMoreHotels && (
              <button
                className="travelLoadMoreButton"
                type="button"
                onClick={handleLoadMore}
                disabled={loadMoreState === "loading"}
              >
                {loadMoreState === "loading" ? (
                  <>
                    <LoaderCircle className="travelSpin" size={18} />
                    {t("travelPage.runtime.loadingMore")}
                  </>
                ) : (
                  <>
                    {t("travelPage.runtime.loadMore")} <ArrowRight size={17} />
                  </>
                )}
              </button>
            )}

          </div>
        </section>
      )}

      {!hotelsOnly && <DestinationDiscovery hotels={indexedShowcase.length ? indexedShowcase : showcaseHotels} checkin={checkin} checkout={checkout} adults={adults} />}

      {deals}

      <section className="travelRoutesSection" aria-live="polite">
        <div className="travelContainer">
          <div className="travelSectionHeading travelShowcaseIntro">
            <h2>{t("brand.journeyTitle")}</h2>
            <p>{t("brand.journeyDescription")}</p>
          </div>

          {showcaseState === "loading" && !showcaseCards.length && (
            <div className="travelShowcaseStatus">
              <LoaderCircle className="travelSpin" size={24} />
              <span>{t("travelPage.runtime.searching")}</span>
            </div>
          )}

          {showcaseState === "error" && (
            <p className="travelSearchMessage travelSearchMessage--error travelShowcaseMessage">
              <AlertCircle size={16} />
              {showcaseError}
            </p>
          )}

          {showcaseState === "success" && showcaseCards.length === 0 && (
            <div className="travelShowcaseStatus">
              <Hotel size={28} />
              <span>{t("travelPage.runtime.noAvailability")}</span>
            </div>
          )}

          {showcaseCards.length > 0 && (
            <div className="travelHotelGrid travelShowcaseGrid">
              {showcaseCards.map((hotel) => (
                <article className="travelHotelCard" key={hotel.hotelId}>
                  <ShowcaseHotelMedia
                    hotel={hotel}
                    to={hotelDetailsUrl(hotel)}
                    ariaLabel={`${hotel.name || t("travelPage.runtime.hotelFallback")} ${countryName(hotel.showcaseCountryCode, language)} ${t("travelPage.runtime.detailsAria")}`}
                    starLabel={`${hotel.stars} ${t("travelPage.runtime.stars")}`}
                    language={language}
                  />

                  <div className="travelHotelBody">
                    {Number(hotel.rating) > 0 && <div className="travelHotelRating">
                      <Star size={15} fill="currentColor" />
                      <strong>{hotel.rating}</strong>
                      {hotel.review_count ? (
                        <span>{hotel.review_count} {t("travelPage.runtime.reviews")}</span>
                      ) : null}
                    </div>}

                    <h3>
                      <Link to={hotelDetailsUrl(hotel)} state={{ hotel }}>
                        {hotel.name || t("travelPage.runtime.hotelFallback")}
                      </Link>
                    </h3>

                    <p>
                      <MapPin size={15} />
                      {hotel.address || hotel.city_name || hotel.showcaseCity}
                    </p>

                    {hotel.offer ? <>
                    <div className="travelRoomLine">
                      <BedDouble size={17} />
                      <span>
                        {hotel.offer?.rates?.[0]?.name ||
                          t("travelPage.runtime.roomFallback")}
                      </span>
                    </div>

                    <div className="travelStayMeta">
                      <span>
                        <UsersRound size={15} />
                        {stayMetaText({
                          adults: hotel.showcaseAdults,
                          checkin: hotel.showcaseCheckin,
                          checkout: hotel.showcaseCheckout,
                          t,
                        }).guests}
                      </span>
                      <span>
                        <CalendarDays size={15} />
                        {stayMetaText({
                          adults: hotel.showcaseAdults,
                          checkin: hotel.showcaseCheckin,
                          checkout: hotel.showcaseCheckout,
                          t,
                        }).nights}
                      </span>
                    </div>

                    <div className="travelHotelPrice">
                      <span>{stayPriceLabel({
                        adults: hotel.showcaseAdults,
                        checkin: hotel.showcaseCheckin,
                        checkout: hotel.showcaseCheckout,
                        t,
                      })}</span>
                      <strong>
                        {money(
                          hotel.offer.suggestedSellingPrice.amount,
                          hotel.offer.suggestedSellingPrice.currency,
                        )}
                      </strong>
                    </div>

                    </> : showcaseState === "loading" && <div className="travelQuotePending" role="status">
                      <LoaderCircle className="travelSpin" size={16} /> {t("travelPage.runtime.checking")}
                    </div>}

                    <Link
                      className="travelHotelDetailsLink"
                      to={hotelDetailsUrl(hotel)}
                      state={{ hotel }}
                    >
                      {t("travelPage.runtime.viewDetails")} <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
          {hasMoreShowcase && (
            <button
              type="button"
              className="travelLoadMoreButton travelShowcaseMore"
              disabled={showcaseState === "loading"}
              onClick={() => loadShowcase({ more: true })}
            >
              {showcaseState === "loading" ? <><LoaderCircle className="travelSpin" size={17} />{t("travelPage.runtime.loadingMore")}</>
                : <>{t("brand.moreHotels")} <ArrowRight size={17} /></>}
            </button>
          )}
        </div>
      </section>
      {!hotelsOnly && <TravelQuestions />}
    </main>
  );
}

function WaveGlass() {
  return (
    <svg className="waveGlass" aria-hidden="true" focusable="false"
      viewBox="0 0 1340 340" preserveAspectRatio="none">
      <defs>
        <linearGradient id="waveSurface" x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".19" />
          <stop offset=".1" stopColor="#bcf8ff" stopOpacity=".06" />
          <stop offset=".54" stopColor="#55dfeb" stopOpacity=".025" />
          <stop offset=".95" stopColor="#c0eeff" stopOpacity=".06" />
          <stop offset="1" stopColor="#fff" stopOpacity=".17" />
        </linearGradient>
        <linearGradient id="wavePrism" x2="1" y2=".08">
          {["#699fff", "#fff", "#d6ffff", "#8acbff", "#fff", "#58fff3",
            "#ccfaff", "#889bff", "#d49eff", "#ff95ca", "#ff9377"].map((color, i) =>
            <stop key={i} offset={i / 10} stopColor={color} />)}
        </linearGradient>
        <linearGradient id="waveGlint" x1=".05" y1="0" x2=".21" y2="1">
          {[1, .1, 1, .24, 0, .03, .12, 1, .15, .9].map((opacity, i) =>
            <stop key={i} offset={i / 9} stopColor="white" stopOpacity={opacity} />)}
        </linearGradient>
        <g id="waveOutline">
          <path className="waveWide" d="M156 5 C293 1 391 55 502 55
            S634 5 754 10 S1024 4 1155 5 Q1332 3 1334 168
            C1338 272 1271 336 1167 335 S885 330 733 335
            C624 338 591 304 482 305 S266 337 187 335
            C69 333 1 232 6 135 Q13 10 156 5Z" />
          <path className="waveCompact" d="M135 5 C282 2 380 49 500 49
            S639 6 740 9 S1104 4 1213 5 Q1331 5 1334 134
            C1337 264 1331 334 1222 335 S850 332 735 335
            C623 337 570 313 475 313 S245 337 134 335
            C29 332 6 270 6 150 Q6 6 135 5Z" />
          <path className="waveStacked" d="M160 2 C350 0 415 4 580 4 S930 1 1170 2
            Q1329 2 1330 23 C1334 105 1315 217 1330 313
            Q1333 337 1175 338 C950 340 790 334 630 334 S338 339 160 338
            Q6 337 10 316 C22 210 3 110 10 23 Q12 3 160 2Z" />
        </g>
      </defs>
      <use href="#waveOutline" fill="url(#waveSurface)" />
      <g fill="none">
        <use href="#waveOutline" stroke="url(#wavePrism)" strokeWidth="13" opacity=".42" className="waveHalo" />
        <use href="#waveOutline" stroke="url(#wavePrism)" strokeWidth="6" opacity=".29" />
        <use href="#waveOutline" stroke="url(#waveGlint)" strokeWidth="4" />
        <use href="#waveOutline" stroke="#16364b" strokeWidth="1.8" opacity=".35" />
        <use href="#waveOutline" stroke="url(#wavePrism)" strokeWidth="1.1" />
        <use href="#waveOutline" stroke="url(#waveGlint)" strokeWidth="1.4" transform="translate(0 -2)" />
      </g>
    </svg>
  );
}

export default Travel;
