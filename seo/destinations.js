// Publish only destinations with enough reviewed provider hotel profiles.
export const destinations = [{ slug: 'antalya', country: 'TR', names: { tr: 'Antalya', en: 'Antalya', de: 'Antalya', fr: 'Antalya', ru: 'Анталья', ar: 'أنطاليا', es: 'Antalya', pt: 'Antalya', it: 'Antalya', zh: '安塔利亚' } }];
export const airports = {
 AYT: { names: { tr: 'Antalya', en: 'Antalya', de: 'Antalya', fr: 'Antalya', ru: 'Анталья', ar: 'أنطاليا', es: 'Antalya', pt: 'Antalya', it: 'Antalya', zh: '安塔利亚' }, airport: 'Antalya Airport' },
 FRA: { names: { tr: 'Frankfurt', en: 'Frankfurt', de: 'Frankfurt', fr: 'Francfort', ru: 'Франкфурт', ar: 'فرانكفورت', es: 'Fráncfort', pt: 'Frankfurt', it: 'Francoforte', zh: '法兰克福' }, airport: 'Frankfurt Airport' },
 IST: { names: { tr: 'İstanbul', en: 'Istanbul', de: 'Istanbul', fr: 'Istanbul', ru: 'Стамбул', ar: 'إسطنبول', es: 'Estambul', pt: 'Istambul', it: 'Istanbul', zh: '伊斯坦布尔' }, airport: 'Istanbul Airport' },
 DXB: { names: { tr: 'Dubai', en: 'Dubai', de: 'Dubai', fr: 'Dubaï', ru: 'Дубай', ar: 'دبي', es: 'Dubái', pt: 'Dubai', it: 'Dubai', zh: '迪拜' }, airport: 'Dubai International Airport' },
 LHR: { names: { tr: 'Londra', en: 'London', de: 'London', fr: 'Londres', ru: 'Лондон', ar: 'لندن', es: 'Londres', pt: 'Londres', it: 'Londra', zh: '伦敦' }, airport: 'London Heathrow Airport' },
};
// Specific airports, not all-airport city codes. No schedule, airline, direct-flight or price claims.
export const routes = [{ from: 'AYT', to: 'FRA' }, { from: 'IST', to: 'DXB' }, { from: 'LHR', to: 'AYT' }];

const localizedCities = {
 pl: ['Antalya', 'Frankfurt nad Menem', 'Stambuł', 'Dubaj', 'Londyn'],
 nl: ['Antalya', 'Frankfurt', 'Istanbul', 'Dubai', 'Londen'],
 nb: ['Antalya', 'Frankfurt', 'Istanbul', 'Dubai', 'London'],
 sv: ['Antalya', 'Frankfurt', 'Istanbul', 'Dubai', 'London'],
 da: ['Antalya', 'Frankfurt', 'Istanbul', 'Dubai', 'London'],
 fi: ['Antalya', 'Frankfurt', 'Istanbul', 'Dubai', 'Lontoo'],
 ja: ['アンタルヤ', 'フランクフルト', 'イスタンブール', 'ドバイ', 'ロンドン'],
 ko: ['안탈리아', '프랑크푸르트', '이스탄불', '두바이', '런던'],
};
for (const [language, names] of Object.entries(localizedCities)) {
 destinations[0].names[language] = names[0];
 ['AYT', 'FRA', 'IST', 'DXB', 'LHR'].forEach((code, index) => { airports[code].names[language] = names[index]; });
}

// A destination only appears after buildPages finds three eligible profiles.
for (const [slug,country,code] of [['istanbul','TR','IST'],['dubai','AE','DXB'],['london','GB','LHR']]) {
  destinations.push({slug,country,names:airports[code].names});
}
const regions = [['paris','FR'],['phuket','TH'],['maldives','MV'],['rome','IT'],['barcelona','ES'],['new-york','US'],
  ['bangkok','TH'],['rio-de-janeiro','BR'],['da-nang','VN'],['siem-reap','KH']];
const namesByLanguage = {
  tr:'Paris|Phuket|Maldivler|Roma|Barselona|New York|Bangkok|Rio de Janeiro|Da Nang|Siem Reap',
  en:'Paris|Phuket|Maldives|Rome|Barcelona|New York|Bangkok|Rio de Janeiro|Da Nang|Siem Reap',
  de:'Paris|Phuket|Malediven|Rom|Barcelona|New York|Bangkok|Rio de Janeiro|Da Nang|Siem Reap',
  fr:'Paris|Phuket|Maldives|Rome|Barcelone|New York|Bangkok|Rio de Janeiro|Da Nang|Siem Reap',
  ru:'Париж|Пхукет|Мальдивы|Рим|Барселона|Нью-Йорк|Бангкок|Рио-де-Жанейро|Дананг|Сиемреап',
  es:'París|Phuket|Maldivas|Roma|Barcelona|Nueva York|Bangkok|Río de Janeiro|Da Nang|Siem Reap',
  it:'Parigi|Phuket|Maldive|Roma|Barcellona|New York|Bangkok|Rio de Janeiro|Da Nang|Siem Reap',
  ar:'باريس|بوكيت|المالديف|روما|برشلونة|نيويورك|بانكوك|ريو دي جانيرو|دا نانغ|سيام ريب',
  pt:'Paris|Phuket|Maldivas|Roma|Barcelona|Nova York|Bangkok|Rio de Janeiro|Da Nang|Siem Reap',
  zh:'巴黎|普吉岛|马尔代夫|罗马|巴塞罗那|纽约|曼谷|里约热内卢|岘港|暹粒',
  ja:'パリ|プーケット|モルディブ|ローマ|バルセロナ|ニューヨーク|バンコク|リオデジャネイロ|ダナン|シェムリアップ',
  ko:'파리|푸껫|몰디브|로마|바르셀로나|뉴욕|방콕|리우데자네이루|다낭|시엠레아프',
  pl:'Paryż|Phuket|Malediwy|Rzym|Barcelona|Nowy Jork|Bangkok|Rio de Janeiro|Da Nang|Siem Reap',
  nl:'Parijs|Phuket|Maldiven|Rome|Barcelona|New York|Bangkok|Rio de Janeiro|Da Nang|Siem Reap',
  nb:'Paris|Phuket|Maldivene|Roma|Barcelona|New York|Bangkok|Rio de Janeiro|Da Nang|Siem Reap',
  da:'Paris|Phuket|Maldiverne|Rom|Barcelona|New York|Bangkok|Rio de Janeiro|Da Nang|Siem Reap',
  sv:'Paris|Phuket|Maldiverna|Rom|Barcelona|New York|Bangkok|Rio de Janeiro|Da Nang|Siem Reap',
  fi:'Pariisi|Phuket|Malediivit|Rooma|Barcelona|New York|Bangkok|Rio de Janeiro|Da Nang|Siem Reap',
};
regions.forEach(([slug,country],i) => destinations.push({slug,country,
  names:Object.fromEntries(Object.entries(namesByLanguage).map(([lang,line])=>[lang,line.split('|')[i]]))}));

// These well-known airport pairs open date-specific searches; no direct-flight or schedule claims.
for (const [code,slug,airport] of [['CDG','paris','Paris Charles de Gaulle Airport'],
  ['BCN','barcelona','Josep Tarradellas Barcelona–El Prat Airport'], ['FCO','rome','Rome Fiumicino Airport']]) {
  airports[code] = {names:destinations.find(d=>d.slug===slug).names,airport};
}
routes.push({from:'FRA',to:'AYT'},{from:'DXB',to:'IST'},{from:'AYT',to:'LHR'},
  {from:'LHR',to:'CDG'},{from:'CDG',to:'BCN'},{from:'DXB',to:'LHR'},{from:'IST',to:'FCO'});

// Always allow searches by city. A permanent landing page still requires reviewed profiles.
export function worldCities(language) {
  return destinations.filter(d => d.slug !== 'maldives').map(d => ({
    slug: d.slug, city: d.names[language], country: d.country,
    href: '/hotels?' + new URLSearchParams({ lang: language, cityName: d.names.en, countryCode: d.country }),
  })).sort((a, b) => a.city.localeCompare(b.city, language));
}
