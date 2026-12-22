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
  return [...unique.values()].sort((a,b) => b.offer.promotion.percent - a.offer.promotion.percent);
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
// Take one city per region every ten minutes. Cache catalog metadata only;
// prices and promotions must be quoted again for each stay.
const regions = [
  [['Antalya','TR'],['Barcelona','ES'],['Istanbul','TR'],['Athens','GR'],['Lisbon','PT'],['Rome','IT'],['Porto','PT'],['Nice','FR']],
  [['Bangkok','TH'],['Tokyo','JP'],['Phuket','TH'],['Singapore','SG'],['Da Nang','VN'],['Kuala Lumpur','MY'],['Seoul','KR'],['Ubud','ID']],
  [['Dubai','AE'],['Marrakech','MA'],['Hurghada','EG'],['Cape Town','ZA'],['Doha','QA'],['Cairo','EG'],['Abu Dhabi','AE'],['Nairobi','KE']],
  [['Miami','US'],['Cancun','MX'],['New York','US'],['Toronto','CA'],['Las Vegas','US'],['Orlando','US'],['Mexico City','MX'],['Vancouver','CA']],
  [['Rio de Janeiro','BR'],['Buenos Aires','AR'],['Lima','PE'],['Cartagena','CO'],['Santiago','CL'],['Sao Paulo','BR'],['Bogota','CO'],['Cusco','PE']],
  [['London','GB'],['Paris','FR'],['Prague','CZ'],['Berlin','DE'],['Amsterdam','NL'],['Budapest','HU'],['Vienna','AT'],['Stockholm','SE']],
];
const catalogs = new Map();
const recent = new Map();

export function rememberDeals(deals) {
  for (const h of deals) {
    recent.delete(h.hotelId);
    recent.set(h.hotelId, { cityName: h.showcaseCity, countryCode: h.showcaseCountryCode,
      mainPhoto: h.main_photo, name: h.name });
  }
  while (recent.size > 38) recent.delete(recent.keys().next().value);
}

function catalog(cityName, countryCode, listHotels, now) {
  const cached = catalogs.get(cityName);
  if (cached && now < cached.expires) return cached.pending;
  const pending = listHotels({ cityName, countryCode, limit: 100, offset: 0 })
    .then(response => {
      const details = new Map((response.data || []).map(h => [h.id, h]));
      const ids = response.hotelIds;
      const rows = Array.isArray(ids) ? ids : typeof ids === 'string' ? ids.split(',') : [...details.keys()];
      return [...new Set(rows)].filter(Boolean).map(id => {
        const h = details.get(id);
        return [id, { cityName, countryCode, mainPhoto: h?.main_photo, name: h?.name }];
      });
    }).catch(error => { catalogs.delete(cityName); throw error; });
  catalogs.set(cityName, { expires: now + 3600000, pending });
  return pending;
}

export async function dealPool(listHotels, excluded, now) {
  const slot = Math.floor(now / 600000);
  const pool = new Map(dealCandidates.map(id => [id, {}]));
  for (const [id, meta] of recent) pool.set(id, meta);
  for (const id of excluded) pool.delete(id);
  const batches = await Promise.allSettled(regions.map((cities, i) => {
    const [city, country] = cities[(slot + i) % cities.length];
    return catalog(city, country, listHotels, now);
  }));
  // At most 12 seeds + 38 recent deals + 6 x 25 new candidates per rates call.
  for (const batch of batches) {
    if (batch.status !== 'fulfilled' || !batch.value.length) continue;
    const rows = batch.value;
    const offset = (Math.floor(slot / regions[0].length) * 25) % rows.length;
    let added = 0;
    for (const [id, meta] of [...rows.slice(offset), ...rows.slice(0, offset)]) {
      if (excluded.has(id)) continue;
      if (!pool.has(id)) added++;
      pool.set(id, meta);
      if (added === 25) break;
    }
  }
  return pool;
}

const allDeals = {
  en: 'View all deals', tr: 'Tüm kampanyaları gör', de: 'Alle Angebote ansehen',
  fr: 'Voir toutes les offres', ru: 'Все предложения', es: 'Ver todas las ofertas',
  ar: 'عرض جميع العروض', pt: 'Ver todas as ofertas', it: 'Vedi tutte le offerte',
  zh: '查看全部优惠', nl: 'Alle aanbiedingen bekijken', nb: 'Se alle tilbud',
  sv: 'Visa alla erbjudanden', da: 'Se alle tilbud', fi: 'Katso kaikki tarjoukset',
  ja: 'すべてのお得なプランを見る', ko: '모든 특가 보기', pl: 'Zobacz wszystkie oferty',
};
export const allDealsLabel = language => allDeals[language] || allDeals.en;
