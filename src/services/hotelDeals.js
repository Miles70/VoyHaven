// Properties with previously observed discounts. Membership never implies a
// current promotion: reprice the stay and check the exact offer every time.
export const dealCandidates = [
  "lp397a8", "lp2ef23", // Lisbon
  "lpcbb0d", "lp55362", "lp51dc2", // Porto
  "lp34306", "lp64ca6", "lp3f728", "lp6557815a", "lp2a152", "lp82bd5", "lp1e919", // Rio
];

export function discountedHotel(hotel) {
  const offers = (hotel.offers || [hotel.offer]).filter(offer => offer?.promotion &&
    offer.promotion.original > offer.suggestedSellingPrice?.amount && offer.promotion.percent > 0);
  if (!offers.length) return null;
  offers.sort((a,b) => a.suggestedSellingPrice.amount - b.suggestedSellingPrice.amount);
  return { ...hotel, offer: offers[0], offers };
}

export function showcaseDeals(hotels) {
  const unique = new Map();
  for (const h of hotels) {
    if (!h.main_photo || unique.has(h.hotelId)) continue;
    const deal = discountedHotel(h);
    if (deal) unique.set(h.hotelId, deal);
  }
  return [...unique.values()].sort((a,b) => b.offer.promotion.percent - a.offer.promotion.percent).slice(0, 15);
}

const labels = {
  en: ['Hotel deals', 'Only hotels with deals', 'Previous', 'Next', 'Pause', 'Play'],
  tr: ['Kampanyalı oteller', 'Sadece kampanyalı oteller', 'Önceki', 'Sonraki', 'Duraklat', 'Oynat'],
  de: ['Hotelangebote', 'Nur Hotels mit Angeboten', 'Zurück', 'Weiter', 'Pause', 'Abspielen'],
  fr: ['Offres hôtelières', 'Hôtels en promotion uniquement', 'Précédent', 'Suivant', 'Pause', 'Lecture'],
  ru: ['Отели со скидками', 'Только отели со скидками', 'Назад', 'Вперёд', 'Пауза', 'Запустить'],
  es: ['Ofertas de hoteles', 'Solo hoteles con ofertas', 'Anterior', 'Siguiente', 'Pausa', 'Reproducir'],
  ar: ['عروض الفنادق', 'الفنادق ذات العروض فقط', 'السابق', 'التالي', 'إيقاف مؤقت', 'تشغيل'],
  pt: ['Ofertas de hotéis', 'Só hotéis com ofertas', 'Anterior', 'Próximo', 'Pausar', 'Reproduzir'],
  it: ['Offerte hotel', 'Solo hotel in offerta', 'Indietro', 'Avanti', 'Pausa', 'Riproduci'],
  zh: ['酒店优惠', '仅显示优惠酒店', '上一页', '下一页', '暂停', '播放'],
  nl: ['Hotelacties', 'Alleen hotels met korting', 'Vorige', 'Volgende', 'Pauze', 'Afspelen'],
  nb: ['Hotelltilbud', 'Kun hoteller med tilbud', 'Forrige', 'Neste', 'Pause', 'Spill av'],
  sv: ['Hotellerbjudanden', 'Endast hotell med erbjudanden', 'Föregående', 'Nästa', 'Pausa', 'Spela'],
  da: ['Hoteltilbud', 'Kun hoteller med tilbud', 'Forrige', 'Næste', 'Pause', 'Afspil'],
  fi: ['Hotellitarjoukset', 'Vain tarjoushotellit', 'Edellinen', 'Seuraava', 'Tauko', 'Toista'],
  ja: ['ホテルのお得なプラン', 'セール中のホテルのみ', '前へ', '次へ', '一時停止', '再生'],
  ko: ['호텔 특가', '할인 호텔만 보기', '이전', '다음', '일시 정지', '재생'],
  pl: ['Promocje hotelowe', 'Tylko hotele w promocji', 'Poprzedni', 'Następny', 'Wstrzymaj', 'Odtwórz'],
};
export const dealLabels = language => labels[language] || labels.en;
