import { additionalTranslations } from "./extended/index.js";
const brandTranslations = {
  en: {
    journeyTitle: "Your next journey starts with VoyHaven",
    journeyDescription: "Wherever you want to go, explore hotel and flight options and shape your travel plans.",
    allRightsReserved: "All rights reserved.",
  },
  tr: {
    journeyTitle: "Bir sonraki yolculuğun VoyHaven ile başlıyor",
    journeyDescription: "Nereye gitmek istersen, otel ve uçuş seçeneklerini keşfet; seyahat planını şekillendir.",
    allRightsReserved: "Tüm hakları saklıdır.",
  },
  ru: {
    journeyTitle: "Ваше следующее путешествие начинается с VoyHaven",
    journeyDescription: "Куда бы вы ни захотели отправиться, выбирайте отели и авиарейсы и планируйте своё путешествие.",
    allRightsReserved: "Все права защищены.",
  },
  ar: {
    journeyTitle: "رحلتك القادمة تبدأ مع VoyHaven",
    journeyDescription: "أينما ترغب في الذهاب، اكتشف خيارات الفنادق ورحلات الطيران وخطط لرحلتك.",
    allRightsReserved: "جميع الحقوق محفوظة.",
  },
  zh: {
    journeyTitle: "下一段旅程，从 VoyHaven 开始",
    journeyDescription: "无论你想去哪里，都可以探索酒店与航班选择，规划属于你的旅程。",
    allRightsReserved: "保留所有权利。",
  },
  es: {
    journeyTitle: "Tu próximo viaje empieza con VoyHaven",
    journeyDescription: "Vayas donde vayas, descubre opciones de hoteles y vuelos y dale forma a tu viaje.",
    allRightsReserved: "Todos los derechos reservados.",
  },
  pt: {
    journeyTitle: "Sua próxima viagem começa com a VoyHaven",
    journeyDescription: "Aonde quer que você queira ir, descubra opções de hotéis e voos e planeje sua viagem.",
    allRightsReserved: "Todos os direitos reservados.",
  },
  fr: {
    journeyTitle: "Votre prochain voyage commence avec VoyHaven",
    journeyDescription: "Où que vous souhaitiez aller, découvrez les hôtels et les vols disponibles et préparez votre voyage.",
    allRightsReserved: "Tous droits réservés.",
  },
  de: {
    journeyTitle: "Deine nächste Reise beginnt mit VoyHaven",
    journeyDescription: "Wohin du auch reisen möchtest: Entdecke Hotels und Flüge und gestalte deine Reisepläne.",
    allRightsReserved: "Alle Rechte vorbehalten.",
  },
  it: {
    journeyTitle: "Il tuo prossimo viaggio inizia con VoyHaven",
    journeyDescription: "Ovunque tu voglia andare, scopri le opzioni di hotel e voli e organizza il tuo viaggio.",
    allRightsReserved: "Tutti i diritti riservati.",
  },
};

export default brandTranslations;

Object.assign(brandTranslations, additionalTranslations("brandTranslations.js", "default"));

const mobileHeadlines = {
  en: ["Book Hotels & Flights", "Worldwide", "Book your stay and flights in one place."],
  tr: ["Dünyanın Her Yerinde", "Otel ve Uçak Bileti", "Tatilin için otelini ayırt, uçak biletini al."],
  de: ["Hotels & Flüge", "weltweit buchen", "Buche Hotel und Flug an einem Ort."],
  fr: ["Réservez hôtels et vols", "dans le monde entier", "Réserve ton hôtel et ton vol au même endroit."],
  ru: ["Отели и авиабилеты", "по всему миру", "Бронируйте отели и билеты в одном месте."],
  es: ["Reserva hoteles y vuelos", "en todo el mundo", "Reserva tu hotel y tu vuelo en un solo lugar."],
  ar: ["احجز الفنادق والرحلات الجوية", "حول العالم", "احجز فندقك ورحلتك الجوية في مكان واحد."],
  pt: ["Reserve hotéis e voos", "no mundo inteiro", "Reserve hotel e voo em um só lugar."],
  it: ["Prenota hotel e voli", "in tutto il mondo", "Prenota hotel e voli in un solo posto."],
  zh: ["预订全球", "酒店和机票", "一站式预订酒店和机票。"],
  nl: ["Boek hotels en vluchten", "wereldwijd", "Boek hotel en vlucht op één plek."],
  nb: ["Bestill hotell og fly", "over hele verden", "Bestill hotell og fly på ett sted."],
  sv: ["Boka hotell och flyg", "i hela världen", "Boka hotell och flyg på ett ställe."],
  da: ["Book hoteller og fly", "i hele verden", "Book hotel og fly ét sted."],
  fi: ["Varaa hotellit ja lennot", "ympäri maailmaa", "Varaa hotelli ja lennot samasta paikasta."],
  ja: ["世界中のホテルと", "航空券を予約", "ホテルと航空券をひとつのサイトで予約。"],
  ko: ["전 세계 호텔과", "항공권 예약", "호텔과 항공권을 한곳에서 예약하세요."],
  pl: ["Rezerwuj hotele i loty", "na całym świecie", "Rezerwuj hotel i lot w jednym miejscu."],
};
for (const [language, [mobileSlogan, mobileAccent, mobileDescription]] of Object.entries(mobileHeadlines)) {
  Object.assign(brandTranslations[language], { mobileSlogan, mobileAccent, mobileDescription });
}

const moreHotels = {
  en: "Show more hotels", tr: "Daha fazla otel gör", de: "Mehr Hotels anzeigen",
  fr: "Voir plus d’hôtels", ru: "Показать больше отелей", es: "Ver más hoteles",
  ar: "عرض المزيد من الفنادق", pt: "Ver mais hotéis", it: "Mostra altri hotel",
  zh: "查看更多酒店", nl: "Meer hotels bekijken", nb: "Vis flere hoteller",
  sv: "Visa fler hotell", da: "Vis flere hoteller", fi: "Näytä lisää hotelleja",
  ja: "ホテルをもっと見る", ko: "호텔 더 보기", pl: "Pokaż więcej hoteli",
};
for (const [language, label] of Object.entries(moreHotels)) {
  brandTranslations[language].moreHotels = label;
}
