import { homeBookingCopy } from "../../shared/home-booking-copy.js";
import stayDiscoveryTranslations from "./stayDiscoveryTranslations.js";
import networkTranslations from "./networkTranslations.js";
import accountTranslations from "./accountTranslations.js";
import { additionalTranslations } from "./extended/index.js";
import hotelRateTranslations from "./hotelRateTranslations";
import rateConditionsTranslations from "./rateConditionsTranslations";
import en from "./locales/en";
import tr from "./locales/tr";
import ru from "./locales/ru";
import ar from "./locales/ar";
import zh from "./locales/zh";
import es from "./locales/es";
import pt from "./locales/pt";
import fr from "./locales/fr";
import de from "./locales/de";
import it from "./locales/it";
import travelPaymentTranslations from "./travelPaymentTranslations";
import travelAuthTranslations from "./travelAuthTranslations";
import hotelDetailTranslations from "./hotelDetailTranslations";
import travelRuntimeTranslations from "./travelRuntimeTranslations";
import brandTranslations from "./brandTranslations";
import discoveryTranslations from "./discoveryTranslations";
import hotelFactsTranslations from "./hotelFactsTranslations";
import hotelContentTranslations from "./hotelContentTranslations";

function withTravelTranslations(baseTranslations, language) {
  const payment = travelPaymentTranslations[language] || travelPaymentTranslations.en;
  const auth = travelAuthTranslations[language] || travelAuthTranslations.en;

  return {
    ...baseTranslations,
    stayDiscovery: stayDiscoveryTranslations[language] || stayDiscoveryTranslations.en,
    network: networkTranslations[language] || networkTranslations.en,
    brand: brandTranslations[language] || brandTranslations.en,
    discovery: discoveryTranslations[language] || discoveryTranslations.en,
    hotelFacts: hotelFactsTranslations[language] || hotelFactsTranslations.en,
    hotelContent: hotelContentTranslations[language] || hotelContentTranslations.en,
    auth,
    account: accountTranslations[language],
    hotelRate: hotelRateTranslations[language],
    rateConditions: rateConditionsTranslations[language] || rateConditionsTranslations.en,
    hotelDetail: hotelDetailTranslations[language] || hotelDetailTranslations.en,
    travelPage: {
      ...baseTranslations.travelPage,
      heroTitle: brandTranslations[language].mobileSlogan,
      heroAccent: brandTranslations[language].mobileAccent,
      heroText: homeBookingCopy[language],
      runtime: travelRuntimeTranslations[language] || travelRuntimeTranslations.en,
    },
    travelPayment: payment,
  };
}

const translations = {
  en: withTravelTranslations(en, "en"),
  tr: withTravelTranslations(tr, "tr"),
  ru: withTravelTranslations(ru, "ru"),
  ar: withTravelTranslations(ar, "ar"),
  zh: withTravelTranslations(zh, "zh"),
  es: withTravelTranslations(es, "es"),
  pt: withTravelTranslations(pt, "pt"),
  fr: withTravelTranslations(fr, "fr"),
  de: withTravelTranslations(de, "de"),
  it: withTravelTranslations(it, "it"),
};

for (const [language, base] of Object.entries(additionalTranslations('locale'))) {
  translations[language] = withTravelTranslations(base, language);
}
export default translations;
