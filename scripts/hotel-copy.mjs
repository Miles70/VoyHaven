// The order of terms in every locale corresponds to these evidence patterns.
const evidence = [
 /\bprivate (?:sandy )?beach\b|private area on the beach/i, /\b(?:aqua|water) ?park\b/i,
 /\bwater ?slides?\b/i, /\bchildren[’']?s pool\b/i, /\bindoor (?:swimming )?pools?\b/i,
 /\boutdoor (?:swimming )?pools?\b/i, /\btennis courts?\b/i, /\b(?:turkish bath|hammam)\b/i,
 /\bsauna\b/i, /\bspa\b(?! (?:bath|hotel|resort))/i, /\b(?:gym|fitness cent(?:er|re))\b/i,
 /\bgarden\b(?! view)/i, /\bterrace\b/i, /\bbalcon(?:y|ies)\b/i, /\bair[ -]condition(?:ing|ed)\b/i,
 /\brestaurants?\b/i, /\broom service\b/i, /\bprivate parking\b/i, /\bwi-?fi\b/i,
 /\bfamily rooms\b/i, /\b(?:fully |well[- ])?equipped kitchen\b/i,
 /\b24.hour (?:front desk|reception)\b/i, /\bswimming pools?\b/i, /\bbars?\b/i, /\bnightclub\b/i,
 /\bmassages?\b/i, /\b(?:private platform beach|private swimming platform)\b/i
];
const locales = {
  "tr": {
    "format": "@ bünyesinde % bulunuyor.",
    "tips": [
      "Plaj erişimini ve havuzların açık olduğu tarihleri seçtiğin konaklama dönemi için kontrol et.",
      "Oda tiplerini karşılaştırırken manzara ve donanım ayrıntılarına bak.",
      "Geç giriş yapacaksan resepsiyon saatlerini ve ulaşım seçeneklerini önceden kontrol et."
    ],
    "terms": [
      "özel plaj",
      "su parkı",
      "su kaydırakları",
      "çocuk havuzu",
      "kapalı havuz",
      "açık havuz",
      "tenis kortu",
      "hamam",
      "sauna",
      "spa",
      "spor salonu",
      "bahçe",
      "teras",
      "balkon",
      "klima",
      "restoran",
      "oda servisi",
      "özel otopark",
      "Wi-Fi",
      "aile odaları",
      "mutfak",
      "24 saat açık resepsiyon",
      "yüzme havuzu",
      "bar",
      "gece kulübü",
      "masaj hizmeti",
      "denize giriş platformu"
    ]
  },
  "en": {
    "format": "Facilities at @ include %.",
    "tips": [
      "Check beach access and pool opening dates for your stay.",
      "Compare views and in-room amenities for the room type you select.",
      "For a late arrival, check reception hours and transport options in advance."
    ],
    "terms": [
      "private beach",
      "water park",
      "water slides",
      "children’s pool",
      "indoor pool",
      "outdoor pool",
      "tennis court",
      "Turkish bath",
      "sauna",
      "spa",
      "gym",
      "garden",
      "terrace",
      "balcony",
      "air conditioning",
      "restaurant",
      "room service",
      "private parking",
      "Wi-Fi",
      "family rooms",
      "kitchen",
      "24-hour reception",
      "swimming pool",
      "bar",
      "nightclub",
      "massage treatments",
      "swimming platform"
    ]
  },
  "de": {
    "format": "Zur Ausstattung von @ gehören unter anderem %.",
    "tips": [
      "Prüfe Strandzugang und Poolöffnungszeiten für deine Reisedaten.",
      "Vergleiche Aussicht und Ausstattung der einzelnen Zimmerkategorien.",
      "Prüfe bei später Anreise die Öffnungszeiten der Rezeption und die Anfahrt."
    ],
    "terms": [
      "Privatstrand",
      "Wasserpark",
      "Wasserrutschen",
      "Kinderbecken",
      "Hallenbad",
      "Außenpool",
      "Tennisplatz",
      "Hamam",
      "Sauna",
      "Spa",
      "Fitnessraum",
      "Garten",
      "Terrasse",
      "Balkon",
      "Klimaanlage",
      "Restaurant",
      "Zimmerservice",
      "Privatparkplatz",
      "WLAN",
      "Familienzimmer",
      "Küche",
      "24-Stunden-Rezeption",
      "Pool",
      "Bar",
      "Nachtclub",
      "Massagen",
      "Badeplattform"
    ]
  },
  "fr": {
    "format": "Parmi les prestations de @ figurent les options suivantes — %.",
    "tips": [
      "Vérifiez les conditions d’accès à la plage et les dates d’ouverture des piscines.",
      "Comparez la vue et les équipements de chaque catégorie de chambre.",
      "En cas d’arrivée tardive, vérifiez les horaires de la réception et les transports."
    ],
    "terms": [
      "plage privée",
      "parc aquatique",
      "toboggans aquatiques",
      "bassin pour enfants",
      "piscine intérieure",
      "piscine extérieure",
      "court de tennis",
      "hammam",
      "sauna",
      "spa",
      "salle de sport",
      "jardin",
      "terrasse",
      "balcon",
      "climatisation",
      "restaurant",
      "service en chambre",
      "parking privé",
      "Wi-Fi",
      "chambres familiales",
      "cuisine",
      "réception 24 h/24",
      "piscine",
      "bar",
      "discothèque",
      "massages",
      "plateforme de baignade"
    ]
  },
  "es": {
    "format": "En @ encontrarás opciones como %.",
    "tips": [
      "Consulta el acceso a la playa y las fechas de apertura de las piscinas.",
      "Compara las vistas y el equipamiento de cada tipo de habitación.",
      "Si llegas tarde, consulta el horario de recepción y las opciones de transporte."
    ],
    "terms": [
      "playa privada",
      "parque acuático",
      "toboganes de agua",
      "piscina infantil",
      "piscina cubierta",
      "piscina exterior",
      "pista de tenis",
      "baño turco",
      "sauna",
      "spa",
      "gimnasio",
      "jardín",
      "terraza",
      "balcón",
      "aire acondicionado",
      "restaurante",
      "servicio de habitaciones",
      "aparcamiento privado",
      "wifi",
      "habitaciones familiares",
      "cocina",
      "recepción 24 horas",
      "piscina",
      "bar",
      "discoteca",
      "masajes",
      "plataforma de baño"
    ]
  },
  "it": {
    "format": "Tra i servizi di @ figurano %.",
    "tips": [
      "Verifica le condizioni di accesso alla spiaggia e le date di apertura delle piscine.",
      "Confronta la vista e le dotazioni delle varie camere.",
      "Se arrivi tardi, verifica gli orari della reception e i collegamenti."
    ],
    "terms": [
      "spiaggia privata",
      "parco acquatico",
      "scivoli d’acqua",
      "piscina per bambini",
      "piscina coperta",
      "piscina all’aperto",
      "campo da tennis",
      "bagno turco",
      "sauna",
      "spa",
      "palestra",
      "giardino",
      "terrazza",
      "balcone",
      "aria condizionata",
      "ristorante",
      "servizio in camera",
      "parcheggio privato",
      "Wi-Fi",
      "camere familiari",
      "cucina",
      "reception 24 ore su 24",
      "piscina",
      "bar",
      "discoteca",
      "massaggi",
      "piattaforma per il bagno"
    ]
  },
  "pt": {
    "format": "Em @ você encontra opções como %.",
    "tips": [
      "Confira o acesso à praia e as datas de funcionamento das piscinas.",
      "Compare a vista e os itens disponíveis em cada tipo de quarto.",
      "Se chegar tarde, confira os horários da recepção e as opções de transporte."
    ],
    "terms": [
      "praia privativa",
      "parque aquático",
      "toboáguas",
      "piscina infantil",
      "piscina coberta",
      "piscina externa",
      "quadra de tênis",
      "banho turco",
      "sauna",
      "spa",
      "academia",
      "jardim",
      "terraço",
      "varanda",
      "ar-condicionado",
      "restaurante",
      "serviço de quarto",
      "estacionamento privativo",
      "Wi-Fi",
      "quartos familiares",
      "cozinha",
      "recepção 24 horas",
      "piscina",
      "bar",
      "casa noturna",
      "massagens",
      "plataforma de banho"
    ]
  },
  "ru": {
    "format": "В числе удобств отеля @ — %.",
    "tips": [
      "Уточните условия доступа к пляжу и даты работы бассейнов.",
      "Сравните вид из окна и оснащение номеров разных категорий.",
      "При позднем заезде уточните часы работы стойки регистрации и варианты проезда."
    ],
    "terms": [
      "частный пляж",
      "аквапарк",
      "водные горки",
      "детский бассейн",
      "крытый бассейн",
      "открытый бассейн",
      "теннисный корт",
      "хаммам",
      "сауна",
      "спа",
      "тренажёрный зал",
      "сад",
      "терраса",
      "балкон",
      "кондиционер",
      "ресторан",
      "обслуживание номеров",
      "частная парковка",
      "Wi-Fi",
      "семейные номера",
      "кухня",
      "круглосуточная стойка регистрации",
      "бассейн",
      "бар",
      "ночной клуб",
      "массаж",
      "платформа для купания"
    ]
  },
  "ar": {
    "format": "تشمل مرافق وخدمات @ ما يلي — %.",
    "tips": [
      "تحقق من شروط دخول الشاطئ ومواعيد فتح المسابح خلال إقامتك.",
      "قارن بين الإطلالات والتجهيزات حسب فئة الغرفة.",
      "عند الوصول المتأخر تحقق من ساعات الاستقبال وخيارات النقل مسبقًا."
    ],
    "terms": [
      "شاطئ خاص",
      "منتزه مائي",
      "منزلقات مائية",
      "مسبح للأطفال",
      "مسبح داخلي",
      "مسبح خارجي",
      "ملعب تنس",
      "حمام تركي",
      "ساونا",
      "سبا",
      "صالة رياضية",
      "حديقة",
      "تراس",
      "شرفة",
      "تكييف",
      "مطعم",
      "خدمة الغرف",
      "موقف خاص",
      "واي فاي",
      "غرف عائلية",
      "مطبخ",
      "استقبال على مدار الساعة",
      "مسبح",
      "بار",
      "نادٍ ليلي",
      "جلسات تدليك",
      "منصة للسباحة"
    ]
  },
  "zh": {
    "format": "@ 的设施和服务包括%。",
    "tips": [
      "预订前请根据出行日期核实海滩使用条件和泳池开放时间，部分设施可能仅在特定季节开放。",
      "比较不同房型时，请查看窗外景观、室内设备和所选客房的具体说明。",
      "如计划较晚抵达，请提前确认前台服务时间以及前往酒店的交通方式。"
    ],
    "terms": [
      "私人海滩",
      "水上乐园",
      "水滑梯",
      "儿童泳池",
      "室内泳池",
      "室外泳池",
      "网球场",
      "土耳其浴",
      "桑拿",
      "水疗中心",
      "健身房",
      "花园",
      "露台",
      "阳台",
      "空调",
      "餐厅",
      "客房送餐服务",
      "私人停车场",
      "无线网络",
      "家庭房",
      "厨房",
      "24小时前台",
      "游泳池",
      "酒吧",
      "夜总会",
      "按摩服务",
      "亲水平台"
    ]
  },
  "ja": {
    "format": "@ では%などを利用できます。",
    "tips": [
      "旅行日程に合わせてビーチの利用条件とプールの営業期間をご確認ください。",
      "客室タイプごとに眺望や室内設備が異なる場合がありますので、予約前にご確認ください。",
      "夜遅く到着する場合はフロントの営業時間と交通手段を事前にご確認ください。"
    ],
    "terms": [
      "プライベートビーチ",
      "ウォーターパーク",
      "ウォータースライダー",
      "子ども用プール",
      "屋内プール",
      "屋外プール",
      "テニスコート",
      "トルコ式風呂",
      "サウナ",
      "スパ",
      "ジム",
      "庭園",
      "テラス",
      "バルコニー",
      "エアコン",
      "レストラン",
      "ルームサービス",
      "専用駐車場",
      "Wi-Fi",
      "ファミリールーム",
      "キッチン",
      "24時間対応のフロント",
      "プール",
      "バー",
      "ナイトクラブ",
      "マッサージ",
      "遊泳用の足場"
    ]
  },
  "ko": {
    "format": "@의 주요 시설과 서비스에는 % 등이 있습니다.",
    "tips": [
      "숙박 날짜에 맞춰 해변 이용 조건과 수영장 운영 기간을 확인하세요.",
      "객실 유형별로 전망과 실내 편의 시설을 비교해 보세요.",
      "늦게 도착한다면 프런트 운영 시간과 교통편을 미리 확인하세요."
    ],
    "terms": [
      "전용 해변",
      "워터파크",
      "워터슬라이드",
      "어린이 수영장",
      "실내 수영장",
      "야외 수영장",
      "테니스장",
      "터키식 목욕탕",
      "사우나",
      "스파",
      "피트니스 센터",
      "정원",
      "테라스",
      "발코니",
      "에어컨",
      "레스토랑",
      "룸서비스",
      "전용 주차장",
      "와이파이",
      "가족 객실",
      "주방",
      "24시간 프런트 데스크",
      "수영장",
      "바",
      "나이트클럽",
      "마사지",
      "수영 플랫폼"
    ]
  },
  "nl": {
    "format": "Bij @ vind je onder meer %.",
    "tips": [
      "Controleer de toegang tot het strand en de openingsperiode van de zwembaden.",
      "Vergelijk het uitzicht en de voorzieningen per kamertype.",
      "Controleer bij late aankomst de openingstijden van de receptie en het vervoer."
    ],
    "terms": [
      "privéstrand",
      "waterpark",
      "waterglijbanen",
      "kinderbad",
      "binnenzwembad",
      "buitenzwembad",
      "tennisbaan",
      "hamam",
      "sauna",
      "spa",
      "fitnessruimte",
      "tuin",
      "terras",
      "balkon",
      "airconditioning",
      "restaurant",
      "roomservice",
      "privéparkeerplaats",
      "wifi",
      "familiekamers",
      "keuken",
      "24-uursreceptie",
      "zwembad",
      "bar",
      "nachtclub",
      "massages",
      "zwemplatform"
    ]
  },
  "nb": {
    "format": "På @ finner du blant annet %.",
    "tips": [
      "Sjekk strandtilgang og når bassengene er åpne under oppholdet.",
      "Sammenlign utsikt og fasiliteter for hver romtype.",
      "Ved sen ankomst bør du sjekke åpningstidene i resepsjonen og transportmulighetene."
    ],
    "terms": [
      "privat strand",
      "badeland",
      "vannsklier",
      "barnebasseng",
      "innendørsbasseng",
      "utendørsbasseng",
      "tennisbane",
      "tyrkisk bad",
      "badstue",
      "spa",
      "treningsrom",
      "hage",
      "terrasse",
      "balkong",
      "klimaanlegg",
      "restaurant",
      "romservice",
      "privat parkering",
      "Wi-Fi",
      "familierom",
      "kjøkken",
      "døgnåpen resepsjon",
      "basseng",
      "bar",
      "nattklubb",
      "massasje",
      "badeplattform"
    ]
  },
  "sv": {
    "format": "På @ finns bland annat %.",
    "tips": [
      "Kontrollera tillgång till stranden och när poolerna är öppna.",
      "Jämför utsikt och utrustning för varje rumstyp.",
      "Kontrollera receptionens öppettider och transportalternativen vid sen ankomst."
    ],
    "terms": [
      "privat strand",
      "vattenpark",
      "vattenrutschkanor",
      "barnpool",
      "inomhuspool",
      "utomhuspool",
      "tennisbana",
      "hamam",
      "bastu",
      "spa",
      "gym",
      "trädgård",
      "terrass",
      "balkong",
      "luftkonditionering",
      "restaurang",
      "rumsservice",
      "privat parkering",
      "wifi",
      "familjerum",
      "kök",
      "dygnet runt-öppen reception",
      "pool",
      "bar",
      "nattklubb",
      "massage",
      "badplattform"
    ]
  },
  "da": {
    "format": "På @ finder du blandt andet %.",
    "tips": [
      "Tjek adgang til stranden og poolenes åbningstider under opholdet.",
      "Sammenlign udsigt og faciliteter for hver værelsestype.",
      "Ved sen ankomst bør du tjekke receptionens åbningstider og transportmulighederne."
    ],
    "terms": [
      "privat strand",
      "vandland",
      "vandrutsjebaner",
      "børnepool",
      "indendørs pool",
      "udendørs pool",
      "tennisbane",
      "tyrkisk bad",
      "sauna",
      "spa",
      "fitnessrum",
      "have",
      "terrasse",
      "altan",
      "aircondition",
      "restaurant",
      "roomservice",
      "privat parkering",
      "wi-fi",
      "familieværelser",
      "køkken",
      "døgnåben reception",
      "pool",
      "bar",
      "natklub",
      "massage",
      "badeplatform"
    ]
  },
  "fi": {
    "format": "Majoituspaikan @ palveluihin ja varusteluun kuuluvat muun muassa %.",
    "tips": [
      "Tarkista rannan käyttöehdot ja uima-altaiden aukioloajat matkan ajalle.",
      "Vertaa eri huonetyyppien näkymiä ja varustelua.",
      "Jos saavut myöhään, tarkista vastaanoton aukioloajat ja kulkuyhteydet."
    ],
    "terms": [
      "oma ranta",
      "vesipuisto",
      "vesiliukumäet",
      "lastenallas",
      "sisäallas",
      "ulkoallas",
      "tenniskenttä",
      "turkkilainen sauna",
      "sauna",
      "kylpylä",
      "kuntosali",
      "puutarha",
      "terassi",
      "parveke",
      "ilmastointi",
      "ravintola",
      "huonepalvelu",
      "yksityinen pysäköinti",
      "Wi-Fi",
      "perhehuoneet",
      "keittiö",
      "ympäri vuorokauden avoinna oleva vastaanotto",
      "uima-allas",
      "baari",
      "yökerho",
      "hieronta",
      "uimatasanne"
    ]
  },
  "pl": {
    "format": "Wśród udogodnień w @ są między innymi %.",
    "tips": [
      "Sprawdź warunki dostępu do plaży i terminy otwarcia basenów.",
      "Porównaj widoki i wyposażenie poszczególnych typów pokoi.",
      "Przy późnym przyjeździe sprawdź godziny pracy recepcji i dostępne środki transportu."
    ],
    "terms": [
      "prywatna plaża",
      "park wodny",
      "zjeżdżalnie wodne",
      "basen dla dzieci",
      "basen kryty",
      "basen odkryty",
      "kort tenisowy",
      "łaźnia turecka",
      "sauna",
      "spa",
      "siłownia",
      "ogród",
      "taras",
      "balkon",
      "klimatyzacja",
      "restauracja",
      "obsługa pokojowa",
      "prywatny parking",
      "Wi-Fi",
      "pokoje rodzinne",
      "kuchnia",
      "całodobowa recepcja",
      "basen",
      "bar",
      "klub nocny",
      "masaże",
      "platforma do kąpieli"
    ]
  }
};

export function amenities(description) {
  const parts = description.replace(/\b(?:spa|garden|terrace) (?:hotel|resort|inn)\b/gi,"property").split(/[.!?;\n]/).filter(s =>
    !/\b(?:not|no|without|closed|unavailable|off.site|renovation|nearby|near|opposite|away|minutes?|miles?|some|certain|selected|public|shuttle|external|adjacent|surcharge|access to a nearby)\b/i.test(s));
  const ids = evidence.flatMap((pattern,i)=> parts.some(s=>pattern.test(s)) ? [i] : []);
  const first=[26,20,19,1,2,3,0];
  const ordered=[...first.filter(i=>ids.includes(i)),...ids.filter(i=>!first.includes(i))];
  return ordered.filter(i=>i!==22 || !ids.some(x=>[4,5].includes(x))).slice(0,7);
}
// Additional detail candidates require explicit supporting source text. These are
// descriptions of available features, never a promise that every room includes them.
const detailEvidence = [
  /\bover[- ]?water villas?\b|\bvillas?\b.{0,150}\b(?:perched|built|set|situated|located) over[- ]?water\b/i, // overwaterVillas
  /\b(?:some|many|select(?:ed)?|certain) villas? (?:feature|have|include|offer)\s+(?:a\s+)?(?:private |individual )?plunge pools?\b/i, // villaPlunge
  /\brooftop (?:swimming |unheated |plunge[- ]?)*pool\b|\b(?:swimming |unheated |plunge[- ]?)*pool on the rooftop\b/i, // rooftopPool
  /\binfinity pool\b/i, // infinityPool
  /\brooftop terrace\b/i, // rooftopTerrace
  /\b(?:kids[’']? club|mini club|children[’']?s club|entertainment club for children)\b/i, // kidsClub
  /\bwater sports\b/i, // waterSports
  /\b(?:enjoy|go|offers?|activities (?:such as|including))\s+diving\b|\bdiving,\s*and\b/i, // diving
  /\byoga (?:studio|sessions?|classes|pavilion)\b/i, // yoga
  /\bbuffet(?:-style)? breakfast\b/i, // buffetBreakfast
  /\bcoffee shop\b|\bcaf[eé]\b/i, // cafe
  /\bgames? room\b|\barcade room\b/i, // gamesRoom
  /\bbowling alley\b/i, // bowling
  /\b(?:meeting rooms?|conference space)\b/i, // meeting
  /\bairport shuttle\b|\bshuttle service to the airport\b|\bairport transfers\b/i, // shuttle
  /\bconcierge(?: services?)?\b/i, // concierge
  /\b(?:some|certain|selected) rooms? (?:also )?(?:have|feature|offer|boast)\b[^.!?;]{0,70}\b(?:sea|ocean) views?\b|\b(?:some|certain|selected) rooms? (?:also )?(?:have|feature|offer|boast)\b[^.!?;]{0,70}\bviews? of the (?:sea|ocean)\b/i, // seaRoom
  /\b(?:by|on|along) a white sandy beach\b/i, // beachSetting
  /\b(?:your own|its own) private outdoor swimming pool\b/i, // villaPrivateOutdoor
  /\brevolving annex\b/i,
  /\bseasonal outdoor (?:swimming )?pool\b/i,
  /\b(?:some|certain|selected) rooms? (?:even )?(?:feature|have|offer)\s+balcon(?:y|ies) or pool views\b/i,
];
const detailLabels = {
  "en": [
    "overwater villas",
    "plunge pools in some villas",
    "a rooftop pool",
    "an infinity pool",
    "a rooftop terrace",
    "a children’s club",
    "water sports",
    "diving",
    "yoga facilities or sessions",
    "buffet breakfast",
    "a café",
    "a games room",
    "bowling",
    "meeting or conference facilities",
    "airport transfers",
    "concierge service",
    "sea views in some rooms",
    "a white sandy beach setting",
    "a private outdoor pool for the villa",
    "a revolving annex building",
    "a seasonal outdoor pool",
    "balconies or pool views in some rooms"
  ],
  "tr": [
    "su üstü villa seçenekleri",
    "bazı villalarda küçük havuzlar",
    "çatı havuzu",
    "sonsuzluk havuzu",
    "çatı terası",
    "çocuk kulübü",
    "su sporları",
    "dalış",
    "yoga alanı veya seansları",
    "açık büfe kahvaltı",
    "kafe",
    "oyun odası",
    "bowling",
    "toplantı veya konferans olanakları",
    "havalimanı transferi",
    "konsiyerj hizmeti",
    "bazı odalarda deniz manzarası",
    "beyaz kumlu plaj çevresi",
    "villaya ait özel açık havuz",
    "dönen ek bina",
    "sezonluk açık havuz",
    "bazı odalarda balkon veya havuz manzarası"
  ],
  "de": [
    "Wasservillen",
    "kleine Tauchbecken in einigen Villen",
    "ein Dachpool",
    "ein Infinity-Pool",
    "eine Dachterrasse",
    "ein Kinderclub",
    "Wassersport",
    "Tauchen",
    "Yoga-Angebote",
    "Frühstücksbuffet",
    "ein Café",
    "ein Spielzimmer",
    "Bowling",
    "Tagungs- oder Konferenzräume",
    "Flughafentransfers",
    "Concierge-Service",
    "Meerblick in einigen Zimmern",
    "eine Lage am weißen Sandstrand",
    "ein privater Außenpool zur Villa",
    "ein sich drehendes Nebengebäude",
    "ein saisonaler Außenpool",
    "Balkone oder Poolblick in einigen Zimmern"
  ],
  "fr": [
    "des villas sur l’eau",
    "de petits bassins dans certaines villas",
    "une piscine sur le toit",
    "une piscine à débordement",
    "une terrasse sur le toit",
    "un club pour enfants",
    "des sports nautiques",
    "la plongée",
    "des espaces ou séances de yoga",
    "un petit-déjeuner buffet",
    "un café",
    "une salle de jeux",
    "le bowling",
    "des espaces de réunion ou de conférence",
    "des transferts aéroport",
    "un service de conciergerie",
    "une vue sur la mer dans certaines chambres",
    "un cadre de plage de sable blanc",
    "une piscine extérieure privée pour la villa",
    "un bâtiment annexe rotatif",
    "une piscine extérieure saisonnière",
    "des balcons ou une vue sur la piscine dans certaines chambres"
  ],
  "es": [
    "villas sobre el agua",
    "pequeñas piscinas en algunas villas",
    "piscina en la azotea",
    "piscina infinita",
    "terraza en la azotea",
    "club infantil",
    "deportes acuáticos",
    "buceo",
    "espacios o sesiones de yoga",
    "desayuno bufé",
    "cafetería",
    "sala de juegos",
    "bolera",
    "instalaciones para reuniones o conferencias",
    "traslados al aeropuerto",
    "servicio de conserjería",
    "vistas al mar en algunas habitaciones",
    "entorno de playa de arena blanca",
    "piscina exterior privada de la villa",
    "un edificio anexo giratorio",
    "piscina exterior de temporada",
    "balcones o vistas a la piscina en algunas habitaciones"
  ],
  "it": [
    "ville sull’acqua",
    "piccole piscine in alcune ville",
    "piscina sul tetto",
    "piscina a sfioro",
    "terrazza sul tetto",
    "miniclub",
    "sport acquatici",
    "immersioni",
    "spazi o sessioni di yoga",
    "colazione a buffet",
    "caffetteria",
    "sala giochi",
    "bowling",
    "spazi per riunioni o conferenze",
    "trasferimenti aeroportuali",
    "servizio concierge",
    "vista mare in alcune camere",
    "un contesto di spiaggia di sabbia bianca",
    "una piscina all’aperto privata della villa",
    "un edificio annesso rotante",
    "piscina all’aperto stagionale",
    "balconi o vista piscina in alcune camere"
  ],
  "pt": [
    "villas sobre a água",
    "pequenas piscinas em algumas villas",
    "piscina na cobertura",
    "piscina de borda infinita",
    "terraço na cobertura",
    "clube infantil",
    "esportes aquáticos",
    "mergulho",
    "espaços ou sessões de ioga",
    "café da manhã em bufê",
    "cafeteria",
    "salão de jogos",
    "boliche",
    "espaços para reuniões ou conferências",
    "traslados ao aeroporto",
    "serviço de concierge",
    "vista para o mar em alguns quartos",
    "ambiente de praia de areia branca",
    "piscina externa privativa da villa",
    "um edifício anexo giratório",
    "piscina externa sazonal",
    "varandas ou vista da piscina em alguns quartos"
  ],
  "ru": [
    "виллы над водой",
    "небольшие бассейны в некоторых виллах",
    "бассейн на крыше",
    "бассейн-инфинити",
    "терраса на крыше",
    "детский клуб",
    "водные виды спорта",
    "дайвинг",
    "зоны или занятия йогой",
    "завтрак «шведский стол»",
    "кафе",
    "игровая комната",
    "боулинг",
    "помещения для встреч или конференций",
    "трансфер из аэропорта или в аэропорт",
    "услуги консьержа",
    "вид на море в некоторых номерах",
    "расположение у белоснежного песчаного пляжа",
    "частный открытый бассейн при вилле",
    "вращающийся корпус",
    "сезонный открытый бассейн",
    "балконы или вид на бассейн в некоторых номерах"
  ],
  "ar": [
    "فلل فوق الماء",
    "مسابح صغيرة في بعض الفلل",
    "مسبح على السطح",
    "مسبح لا متناهٍ",
    "تراس على السطح",
    "نادٍ للأطفال",
    "رياضات مائية",
    "غوص",
    "مرافق أو جلسات يوغا",
    "إفطار بنظام البوفيه",
    "مقهى",
    "غرفة ألعاب",
    "بولينغ",
    "مرافق للاجتماعات أو المؤتمرات",
    "خدمة نقل من وإلى المطار",
    "خدمة الكونسيرج",
    "إطلالات على البحر في بعض الغرف",
    "موقع على شاطئ رملي أبيض",
    "مسبح خارجي خاص بالفيلا",
    "مبنى ملحق دوار",
    "مسبح خارجي موسمي",
    "شرفات أو إطلالات على المسبح في بعض الغرف"
  ],
  "zh": [
    "水上别墅",
    "部分别墅配有小型浸水池",
    "屋顶泳池",
    "无边泳池",
    "屋顶露台",
    "儿童俱乐部",
    "水上运动",
    "潜水",
    "瑜伽场地或课程",
    "自助早餐",
    "咖啡馆",
    "游戏室",
    "保龄球",
    "会议设施",
    "机场接送",
    "礼宾服务",
    "部分客房可欣赏海景",
    "白色沙滩环境",
    "别墅专属室外泳池",
    "旋转附楼",
    "季节性室外泳池",
    "部分客房设有阳台或泳池景观"
  ],
  "ja": [
    "水上ヴィラ",
    "一部のヴィラの小型プール",
    "屋上プール",
    "インフィニティプール",
    "屋上テラス",
    "キッズクラブ",
    "ウォータースポーツ",
    "ダイビング",
    "ヨガの施設やセッション",
    "ビュッフェ式朝食",
    "カフェ",
    "ゲームルーム",
    "ボウリング",
    "会議・カンファレンス施設",
    "空港送迎",
    "コンシェルジュサービス",
    "一部客室からの海の眺め",
    "白い砂浜のロケーション",
    "ヴィラ専用屋外プール",
    "回転する別館",
    "季節営業の屋外プール",
    "一部客室のバルコニーやプールの眺め"
  ],
  "ko": [
    "수상 빌라",
    "일부 빌라의 소형 수영장",
    "루프탑 수영장",
    "인피니티 풀",
    "루프탑 테라스",
    "키즈 클럽",
    "수상 스포츠",
    "다이빙",
    "요가 시설 또는 세션",
    "조식 뷔페",
    "카페",
    "게임룸",
    "볼링",
    "회의 또는 콘퍼런스 시설",
    "공항 이동 서비스",
    "컨시어지 서비스",
    "일부 객실의 바다 전망",
    "백사장 해변 주변 환경",
    "빌라 전용 야외 수영장",
    "회전하는 별관 건물",
    "계절 운영 야외 수영장",
    "일부 객실의 발코니 또는 수영장 전망"
  ],
  "nl": [
    "watervilla’s",
    "kleine dompelbaden bij sommige villa’s",
    "een zwembad op het dak",
    "een infinitypool",
    "een dakterras",
    "een kinderclub",
    "watersport",
    "duiken",
    "yogafaciliteiten of -sessies",
    "ontbijtbuffet",
    "een café",
    "een speelruimte",
    "bowling",
    "vergader- of conferentiefaciliteiten",
    "luchthaventransfers",
    "conciërgeservice",
    "zeezicht in sommige kamers",
    "een ligging aan een wit zandstrand",
    "een privébuitenzwembad bij de villa",
    "een draaiend bijgebouw",
    "een seizoensgebonden buitenzwembad",
    "balkons of zwembadzicht in sommige kamers"
  ],
  "nb": [
    "villaer over vannet",
    "små basseng i enkelte villaer",
    "basseng på taket",
    "evighetsbasseng",
    "takterrasse",
    "barneklubb",
    "vannsport",
    "dykking",
    "yogafasiliteter eller økter",
    "frokostbuffé",
    "kafé",
    "spillrom",
    "bowling",
    "møte- eller konferansefasiliteter",
    "flyplasstransport",
    "conciergetjeneste",
    "sjøutsikt fra enkelte rom",
    "beliggenhet ved en hvit sandstrand",
    "privat utendørsbasseng ved villaen",
    "et roterende tilbygg",
    "sesongåpent utendørsbasseng",
    "balkong eller bassengutsikt fra enkelte rom"
  ],
  "sv": [
    "villor över vattnet",
    "små pooler i vissa villor",
    "pool på taket",
    "infinitypool",
    "takterrass",
    "barnklubb",
    "vattensporter",
    "dykning",
    "yogafaciliteter eller pass",
    "frukostbuffé",
    "kafé",
    "spelrum",
    "bowling",
    "mötes- eller konferenslokaler",
    "flygplatstransfer",
    "conciergeservice",
    "havsutsikt från vissa rum",
    "läge vid en vit sandstrand",
    "privat utomhuspool vid villan",
    "en roterande annexbyggnad",
    "en säsongsöppen utomhuspool",
    "balkonger eller poolutsikt i vissa rum"
  ],
  "da": [
    "villaer over vandet",
    "små pools ved nogle villaer",
    "pool på taget",
    "infinitypool",
    "tagterrasse",
    "børneklub",
    "vandsport",
    "dykning",
    "yogafaciliteter eller sessioner",
    "morgenmadsbuffet",
    "café",
    "spillerum",
    "bowling",
    "møde- eller konferencefaciliteter",
    "lufthavnstransport",
    "conciergeservice",
    "havudsigt fra nogle værelser",
    "beliggenhed ved en hvid sandstrand",
    "privat udendørs pool ved villaen",
    "en roterende anneksbygning",
    "en sæsonåben udendørs pool",
    "balkoner eller pooludsigt fra nogle værelser"
  ],
  "fi": [
    "veden päällä sijaitsevat huvilat",
    "pienet altaat joissakin huviloissa",
    "kattouima-allas",
    "infinity-allas",
    "kattoterassi",
    "lastenkerho",
    "vesiurheilu",
    "sukellus",
    "joogatilat tai -tunnit",
    "buffetaamiainen",
    "kahvila",
    "pelihuone",
    "keilailu",
    "kokous- tai konferenssitilat",
    "lentokenttäkuljetukset",
    "concierge-palvelu",
    "merinäköala joistakin huoneista",
    "sijainti valkoisen hiekkarannan äärellä",
    "huvilan yksityinen ulkoallas",
    "pyörivä sivurakennus",
    "kausiluonteinen ulkoallas",
    "parveke tai allasnäköala joissakin huoneissa"
  ],
  "pl": [
    "wille nad wodą",
    "małe baseny w niektórych willach",
    "basen na dachu",
    "basen infinity",
    "taras na dachu",
    "klub dla dzieci",
    "sporty wodne",
    "nurkowanie",
    "miejsca lub zajęcia jogi",
    "śniadanie w formie bufetu",
    "kawiarnia",
    "pokój gier",
    "kręgle",
    "zaplecze spotkań lub konferencji",
    "transfery lotniskowe",
    "usługi concierge",
    "widok na morze w niektórych pokojach",
    "położenie przy białej, piaszczystej plaży",
    "prywatny basen zewnętrzny przy willi",
    "obrotowy budynek aneksu",
    "sezonowy basen odkryty",
    "balkony lub widok na basen w niektórych pokojach"
  ]
};
const exclusions = /\b(?:not|no|without|closed|unavailable|off.site|renovation|external|public|nearby|near|opposite|adjacent|away|minutes?|miles?)\b/i;
export function hotelHighlights(description) {
  const parts = description.replace(/&amp;/gi, '&').split(/[.!?;\n]/);
  return detailEvidence.flatMap((pattern,i) => parts.some(s => {
    if (exclusions.test(s) || !pattern.test(s)) return false;
    // Room-limited claims keep their source qualifier. Other details do not
    // generalize mentions restricted to only selected room types.
    if (![1,16,21].includes(i) && /\b(?:some|certain|selected|only)\b/i.test(s)) return false;
    if (i === 18 && !/\bvilla\b/i.test(description)) return false;
    return true;
  }) ? [i] : []);
}
// Narrative templates stay intentionally short, grounded in confirmed source features,
// and selected by the character of each hotel rather than by its marketing language.
const travelNarrative = {
  "en": [
    "For a break by the water in ~, @ offers % to enjoy at your own pace.",
    "For a family trip to ~, @ offers % for time spent together.",
    "Make time for yourself on your ~ trip at @, where % can be part of your day.",
    "Set your own pace during a stay at @ in ~, with %.",
    "Between outings in ~, make @ your base and take advantage of %.",
    "Consider % as well when planning your stay.",
    "You can also look forward to %.",
    "For a little extra variety, there are options such as %.",
    "You can also make time for % during your stay.",
    "Your plans can also include %."
  ],
  "tr": [
    "~ tatilinde denizin tadını çıkarmak istersen @, % gibi olanaklarla güzel bir seçenek.",
    "% gibi olanaklar sunan @, ~ tatilinde birlikte vakit geçirmek isteyen ailelere hitap ediyor.",
    "% gibi olanaklar sunan @, ~ gezisinin ardından dinlenmek isteyenler için hoş bir seçenek.",
    "@, ~ konaklamanı kendi temponda sürdürmene yardımcı olacak % gibi olanaklar sunuyor.",
    "~ gezisinde konaklamanı @ ile planlayabilir, % gibi olanaklardan yararlanabilirsin.",
    "İhtiyaç duyduğunda % gibi olanakları da değerlendirebilirsin.",
    "Dilersen konaklamana % gibi seçenekleri de katabilirsin.",
    "Tesiste ayrıca % bulunuyor.",
    "Ayrıca % gibi olanaklardan da yararlanabilirsin.",
    "Tesiste % gibi olanaklardan da yararlanabilirsin."
  ],
  "de": [
    "Für eine Auszeit am Wasser in ~ bietet @ % für entspannte Urlaubstage.",
    "Du planst Familienferien in ~? Bei @ gehören % zu den Möglichkeiten für gemeinsame Stunden.",
    "Nimm dir auf deiner Reise nach ~ Zeit für dich: Bei @ stehen dir % zur Verfügung.",
    "Gestalte deinen Aufenthalt in ~ nach deinem eigenen Rhythmus: Bei @ findest du %.",
    "Entdecke ~ in deinem Tempo und nutze bei deinem Aufenthalt in @ %.",
    "Auch % kannst du bei der Planung deines Aufenthalts berücksichtigen.",
    "Freu dich außerdem auf %.",
    "Für zusätzliche Abwechslung sorgen Angebote wie %.",
    "Auch für % kannst du dir Zeit nehmen.",
    "Bei deiner Planung kannst du auch % berücksichtigen."
  ],
  "fr": [
    "Pour une escapade au bord de l’eau à ~, @ propose % pour profiter de son séjour.",
    "Pour un séjour en famille à ~, @ propose des options telles que % pour passer du temps ensemble.",
    "Lors de ton voyage à ~, prends le temps de souffler chez @, avec des options comme %.",
    "Vis ton séjour à ~ à ton rythme chez @, avec %.",
    "Explore ~ à ton rythme et profite de services tels que % lors de ton séjour chez @.",
    "Pense aussi à % en préparant ton séjour.",
    "Tu peux également profiter de possibilités comme %.",
    "Pour varier les plaisirs, tu peux aussi envisager %.",
    "Tu peux aussi prendre le temps de profiter de possibilités comme %.",
    "Tu peux également tenir compte de % dans tes projets."
  ],
  "es": [
    "Para una escapada junto al agua en ~, @ te ofrece % para disfrutar del viaje.",
    "Para un viaje en familia a ~, en @ encontrarás % para pasar tiempo juntos.",
    "En tu viaje a ~, reserva un momento para desconectar en @, con %.",
    "Vive tu estancia en ~ a tu ritmo en @, con %.",
    "Explora ~ a tu ritmo y aprovecha % durante tu estancia en @.",
    "Ten también en cuenta % al planificar tu estancia.",
    "También puedes disfrutar de %.",
    "Para variar tus días, hay opciones como %.",
    "También puedes reservar tiempo para disfrutar de %.",
    "Al organizar tu estancia, valora también %."
  ],
  "it": [
    "Per una vacanza vicino all’acqua a ~, @ propone % per goderti il soggiorno.",
    "Per un viaggio in famiglia a ~, da @ trovi % per trascorrere del tempo insieme.",
    "Durante il viaggio a ~, concediti un momento di pausa da @, con %.",
    "Vivi il tuo soggiorno a ~ al ritmo che preferisci da @, con %.",
    "Esplora ~ come preferisci e approfitta di % durante il soggiorno da @.",
    "Considera anche % quando organizzi il soggiorno.",
    "Puoi inoltre approfittare di %.",
    "Per variare le tue giornate, ci sono opzioni come %.",
    "Puoi anche ritagliarti del tempo per %.",
    "Nei tuoi programmi puoi considerare anche %."
  ],
  "pt": [
    "Para uma pausa à beira da água em ~, @ oferece % para você curtir a viagem.",
    "Para uma viagem em família a ~, em @ você encontra % para passar tempo juntos.",
    "Na sua viagem a ~, reserve um momento para relaxar em @, com %.",
    "Viva sua estadia em ~ no seu ritmo em @, com %.",
    "Explore ~ no seu ritmo e aproveite % durante a estadia em @.",
    "Considere também % ao planejar a estadia.",
    "Você também pode aproveitar %.",
    "Para variar os seus dias, há opções como %.",
    "Também vale reservar tempo para aproveitar %.",
    "Você também pode incluir % nos seus planos."
  ],
  "ru": [
    "Для отдыха у воды в ~ отель @ предлагает % — можно выбрать, как провести время.",
    "Для семейного отдыха в ~ в @ есть такие возможности, как %, чтобы проводить время вместе.",
    "Во время поездки в ~ найди время для отдыха в @: здесь есть %.",
    "Проведи время в ~ в своём ритме, выбрав @, где доступны %.",
    "Исследуй ~ в своём темпе, остановившись в @, где есть %.",
    "При планировании отдыха обрати внимание и на %.",
    "Также можно воспользоваться такими возможностями, как %.",
    "Разнообразить отдых помогут такие возможности, как %.",
    "Во время отдыха можно найти время и для %.",
    "При планировании поездки стоит учесть и такие возможности, как %."
  ],
  "ar": [
    "لقضاء عطلة قرب الماء في ~، يتيح لك @ الاستمتاع بخيارات مثل %.",
    "لرحلة عائلية إلى ~، يوفر @ خيارات لقضاء الوقت معًا مثل %.",
    "خصص وقتًا للاسترخاء خلال رحلتك إلى ~ في @، مع خيارات مثل %.",
    "استمتع بإقامة في ~ على وتيرتك الخاصة في @، مع خيارات مثل %.",
    "استكشف ~ على وتيرتك الخاصة واستفد خلال إقامتك في @ من مرافق مثل %.",
    "ضع في اعتبارك أيضًا % عند التخطيط لإقامتك.",
    "يمكنك كذلك الاستمتاع بخيارات مثل %.",
    "ولتنويع أيام إقامتك، تتوفر خيارات مثل %.",
    "يمكنك كذلك تخصيص وقت للاستمتاع بخيارات مثل %.",
    "عند التخطيط لرحلتك، ضع في اعتبارك أيضًا %."
  ],
  "zh": [
    "在~计划一段亲水假期时，@提供%等选择，让你按喜欢的方式度过时光。",
    "一家人去~旅行时，@提供%等设施，方便安排共同的休闲时光。",
    "在~旅行时，不妨在@放慢节奏，体验%等休闲选择。",
    "在~的旅途中，入住@，利用%等设施，按自己的节奏安排行程。",
    "把@作为探索~时的住宿选择，在旅途中还可利用%等设施。",
    "安排行程时，也可以考虑%等选择。",
    "住宿期间还可以体验%等设施。",
    "如果想让每天有所不同，也有%等选择。",
    "住宿期间，也可以留出时间体验%等设施。",
    "安排行程时，不妨也考虑%等选择。"
  ],
  "ja": [
    "~で水辺の休日を計画するなら、@では%などを取り入れた滞在が楽しめます。",
    "~への家族旅行を計画中なら、@では%など家族で過ごす時間の選択肢があります。",
    "~への旅では、@の%などを利用して、ひと息つく時間も作れます。",
    "~で自分のペースで過ごすなら、@では%などを利用できます。",
    "~を自分のペースで巡りながら、@で%などを利用できる滞在を計画してみてください。",
    "滞在の計画には%なども検討できます。",
    "%なども滞在中の選択肢です。",
    "日々の過ごし方を変えたいときには%などもあります。",
    "滞在中は%などを楽しむ時間も作れます。",
    "旅行の計画には%なども取り入れられます。"
  ],
  "ko": [
    "~에서 물가의 휴가를 계획한다면, @에서 % 등의 시설을 이용하며 여유로운 시간을 보낼 수 있습니다.",
    "~으로 가족 여행을 계획하고 있다면, @에서는 % 등 함께 시간을 보낼 수 있는 선택지가 있습니다.",
    "~ 여행 중 잠시 쉬어가고 싶다면, @의 % 등을 이용해 여유를 즐길 수 있습니다.",
    "~에서 자신만의 속도로 머물고 싶다면, @의 % 등의 시설을 살펴보세요.",
    "~을 여유롭게 둘러보며 @에 머무는 동안 % 등의 시설을 이용할 수 있습니다.",
    "숙박을 계획할 때 % 등의 선택지도 고려해 보세요.",
    "% 등의 시설도 이용할 수 있습니다.",
    "하루를 다채롭게 즐길 수 있도록 % 등의 선택지도 마련되어 있습니다.",
    "머무는 동안 % 등을 즐길 시간도 마련해 보세요.",
    "여행을 계획하면서 % 등의 선택지도 살펴보세요."
  ],
  "nl": [
    "Voor een verblijf aan het water in ~ biedt @ % om van je vakantie te genieten.",
    "Voor een gezinsreis naar ~ biedt @ mogelijkheden zoals % om samen tijd door te brengen.",
    "Neem tijdens je reis naar ~ even tijd voor jezelf bij @, met %.",
    "Verblijf in ~ op je eigen tempo bij @, met %.",
    "Verken ~ op je eigen tempo en maak tijdens je verblijf bij @ gebruik van %.",
    "Kijk bij het plannen van je verblijf ook naar %.",
    "Daarnaast kun je denken aan %.",
    "Voor wat afwisseling zijn er ook opties zoals %.",
    "Maak tijdens je verblijf ook tijd voor %.",
    "Bij het plannen kun je ook % overwegen."
  ],
  "nb": [
    "For en ferie ved vannet i ~ har @ % som du kan benytte under oppholdet.",
    "På en familietur til ~ finner du på @ muligheter som % for tid sammen.",
    "Ta deg tid til å koble av på reisen til ~ på @, med %.",
    "Opplev ~ i ditt eget tempo med et opphold på @, hvor du finner %.",
    "Utforsk ~ i ditt eget tempo og benytt % under oppholdet på @.",
    "Ta også med % når du planlegger oppholdet.",
    "Du kan dessuten se frem til %.",
    "For litt avveksling finnes også muligheter som %.",
    "Under oppholdet kan du også sette av tid til %.",
    "Vurder også % når du legger planene."
  ],
  "sv": [
    "För en semester vid vattnet i ~ erbjuder @ % för sköna semesterdagar.",
    "På en familjeresa till ~ finns på @ alternativ som % för tid tillsammans.",
    "Ta en paus under resan till ~ på @, där du hittar %.",
    "Upplev ~ i din egen takt med en vistelse på @, med %.",
    "Utforska ~ i din egen takt och ta del av % under vistelsen på @.",
    "Tänk också på % när du planerar vistelsen.",
    "Du kan dessutom se fram emot %.",
    "För lite omväxling finns också alternativ som %.",
    "Under vistelsen kan du även avsätta tid för %.",
    "När du planerar kan du också överväga %."
  ],
  "da": [
    "Til en ferie ved vandet i ~ tilbyder @ % til gode stunder under opholdet.",
    "Til en familietur til ~ tilbyder @ muligheder som % til tid sammen.",
    "Tag dig tid til at slappe af på rejsen til ~ på @, med %.",
    "Oplev ~ i dit eget tempo med et ophold på @, hvor du finder %.",
    "Udforsk ~ i dit eget tempo, og benyt % under opholdet på @.",
    "Overvej også % når du planlægger opholdet.",
    "Du kan desuden se frem til %.",
    "For lidt afveksling er der også muligheder som %.",
    "Under opholdet kan du også sætte tid af til %.",
    "Når du planlægger, kan du også overveje %."
  ],
  "fi": [
    "Jos suunnittelet lomaa veden äärellä kohteessa ~, @ tarjoaa käyttöösi esimerkiksi %.",
    "Perhematkalla kohteeseen ~ yhteistä lomaa täydentävät majoituspaikan @ mukavuudet, kuten %.",
    "Varaa matkallasi kohteeseen ~ hetki rentoutumiselle majoituspaikassa @, jossa on esimerkiksi %.",
    "Vietä lomaa kohteessa ~ omassa tahdissasi majoituspaikassa @, jossa on esimerkiksi %.",
    "Tutustu kohteeseen ~ omaan tahtiisi ja hyödynnä majoituspaikan @ tarjoamat mukavuudet, kuten %.",
    "Matkaa suunnitellessa kannattaa huomioida myös %.",
    "Voit myös harkita mukavuuksia, kuten %.",
    "Vaihtelua päiviin tuovat myös esimerkiksi %.",
    "Voit varata aikaa myös mukavuuksille, kuten %.",
    "Matkaa suunnitellessa voit huomioida myös %."
  ],
  "pl": [
    "Planujesz wypoczynek nad wodą w ~? W @ dostępne są takie udogodnienia jak %.",
    "Na rodzinny wypoczynek w ~, @ daje możliwość skorzystania z udogodnień takich jak %.",
    "W czasie podróży do ~ znajdź chwilę na odpoczynek w @, gdzie są dostępne takie udogodnienia jak %.",
    "Spędź pobyt w ~ we własnym tempie, wybierając @ i takie udogodnienia jak %.",
    "Zwiedzaj ~ we własnym tempie, korzystając w @ z udogodnień takich jak %.",
    "Planując pobyt, weź pod uwagę także %.",
    "Możesz także skorzystać z takich możliwości jak %.",
    "Dodatkowe urozmaicenie pobytu zapewnią takie możliwości jak %.",
    "W czasie pobytu możesz również znaleźć czas na %.",
    "Planując pobyt, rozważ również %."
  ]
};
const signatureNarrative = {
  "en": [
    "At @, villa options are nestled by a white sandy beach or set over the water, inviting you to slow down and enjoy the surroundings. Make time for the infinity pool, spa, restaurants and bars; some villas also feature a plunge pool.",
    "After exploring ~, take a moment to unwind at @ by the rooftop pool.",
    "For a different kind of stay in ~, @ stands out with a revolving annex.",
    "Enjoy a stay at @ in ~ with a private outdoor pool for the villa itself.",
    "At @, make time for the infinity pool, diving and yoga during your stay in ~.",
    "Just a short walk from the Opéra Garnier and its metro station, @ is a handy base for discovering Paris."
  ],
  "tr": [
    "Beyaz kumlu plajın yanı başında ya da suyun üzerinde konumlanan villa seçenekleriyle @, ~ tatilinde dinlenmek isteyenler için hoş bir adres. Sonsuzluk havuzunda yüzebilir, spada dinlenebilir, restoran ve barların keyfini çıkarabilirsin; bazı villalarda küçük havuzlar da bulunuyor.",
    "~ gezisinin ardından @, çatı havuzunda dinlenmek için keyifli bir seçenek sunuyor.",
    "~ seyahatinde farklı bir konaklama deneyimi arıyorsan @, dönen ek binasıyla dikkat çekiyor.",
    "@, villaya ait özel açık havuzuyla ~ tatilinde kendi alanında dinlenmek isteyenlere hitap ediyor.",
    "@ ile ~ tatilinde sonsuzluk havuzunda yüzmeye, dalışa ve yogaya zaman ayırabilirsin.",
    "Opéra Garnier ve opera metro istasyonunun hemen yakınındaki @, Paris’i keşfetmek için güzel bir konaklama seçeneği."
  ],
  "de": [
    "Bei @ liegen die Villen entweder an einem weißen Sandstrand oder über dem Wasser – eine Einladung, auf der Insel zur Ruhe zu kommen. Nimm dir Zeit für den Infinity-Pool, das Spa, die Restaurants und Bars; einige Villen haben zudem ein kleines Tauchbecken.",
    "Nach einem Tag in ~ kannst du bei @ am Dachpool entspannen.",
    "Wer für den Aufenthalt in ~ etwas Besonderes sucht, findet bei @ ein ungewöhnliches, sich drehendes Nebengebäude.",
    "Bei @ in ~ kannst du deinen Aufenthalt mit dem privaten Außenpool der Villa genießen.",
    "Bei @ in ~ kannst du dir Zeit für den Infinity-Pool, Tauchen und Yoga nehmen.",
    "@ liegt ganz in der Nähe der Opéra Garnier und der Metrostation Opéra und ist ein guter Ausgangspunkt für Paris."
  ],
  "fr": [
    "Chez @, les villas se trouvent au bord d’une plage de sable blanc ou au-dessus de l’eau, une invitation à ralentir le rythme de tes vacances. Profite de la piscine à débordement, du spa, des restaurants et des bars ; certaines villas disposent aussi d’un petit bassin.",
    "Après une journée à découvrir ~, prends le temps de te détendre au bord de la piscine sur le toit de @.",
    "Pour un séjour différent à ~, le bâtiment annexe rotatif de @ est une particularité qui attire l’attention.",
    "Chez @ à ~, profite d’une piscine extérieure réservée à la villa.",
    "Chez @ à ~, prends le temps de profiter de la piscine à débordement, de la plongée et du yoga.",
    "À deux pas de l’Opéra Garnier et de la station de métro Opéra, @ constitue un point de départ pratique pour découvrir Paris."
  ],
  "es": [
    "En @ las villas se sitúan junto a una playa de arena blanca o sobre el agua, una invitación a disfrutar de unas vacaciones en la isla sin prisas. Reserva tiempo para la piscina infinita, el spa, los restaurantes y los bares; algunas villas también tienen una pequeña piscina.",
    "Tras recorrer ~, tómate un descanso junto a la piscina en la azotea de @.",
    "Para una estancia diferente en ~, @ cuenta con un singular edificio anexo giratorio.",
    "En @, en ~, disfruta de una piscina exterior privada de la villa.",
    "En @, en ~, reserva tiempo para la piscina infinita, el buceo y el yoga.",
    "A pocos pasos de la Ópera Garnier y de la estación de metro Opéra, @ es una opción práctica para descubrir París."
  ],
  "it": [
    "Da @, le ville si trovano accanto a una spiaggia di sabbia bianca o sopra l’acqua, un invito a rallentare il ritmo della vacanza. Concediti del tempo per la piscina a sfioro, la spa, i ristoranti e i bar; alcune ville hanno anche una piccola piscina.",
    "Dopo una giornata a esplorare ~, concediti una pausa a bordo della piscina sul tetto di @.",
    "Se cerchi un soggiorno diverso a ~, l’edificio annesso rotante di @ è una caratteristica insolita.",
    "Da @ a ~, goditi il soggiorno con la piscina all’aperto privata della villa.",
    "Da @ a ~, concediti del tempo per la piscina a sfioro, le immersioni e lo yoga.",
    "A pochi passi dall’Opéra Garnier e dalla stazione della metro Opéra, @ è un comodo punto di partenza per scoprire Parigi."
  ],
  "pt": [
    "Em @, as villas ficam junto a uma praia de areia branca ou sobre a água, um convite para viver a sua viagem à ilha sem pressa. Aproveite a piscina de borda infinita, o spa, os restaurantes e os bares; algumas villas também têm uma pequena piscina.",
    "Depois de explorar ~, reserve um momento para relaxar junto à piscina na cobertura de @.",
    "Para uma estadia diferente em ~, o edifício anexo giratório de @ é uma característica que chama a atenção.",
    "Em @, em ~, aproveite a piscina externa privativa da villa.",
    "Em @, em ~, reserve tempo para a piscina de borda infinita, mergulho e ioga.",
    "A poucos passos da Ópera Garnier e da estação de metrô Opéra, @ é uma opção prática para explorar Paris."
  ],
  "ru": [
    "Виллы @ расположены у белого песчаного пляжа или над водой — здесь можно отвлечься от привычного ритма и насладиться отпуском у воды. Выдели время для бассейна-инфинити, спа, ресторанов и баров; в некоторых виллах также есть небольшие бассейны.",
    "После прогулок по ~ можно отдохнуть у бассейна на крыше @.",
    "Необычное впечатление от проживания в ~ может подарить @ с его вращающимся корпусом.",
    "В @ в ~ можно отдохнуть у частного открытого бассейна при вилле.",
    "В @ в ~ выдели время для бассейна-инфинити, дайвинга и йоги.",
    "@ находится в нескольких шагах от Оперы Гарнье и станции метро Opéra — удобно для знакомства с Парижем."
  ],
  "ar": [
    "في @ تقع الفلل بجوار شاطئ رملي أبيض أو فوق الماء، في أجواء تدعوك إلى التمهل والاستمتاع بعطلتك قرب الماء. خصص وقتًا للمسبح اللامتناهي والسبا والمطاعم والبارات؛ وتضم بعض الفلل أيضًا مسابح صغيرة.",
    "بعد استكشاف ~، خصص وقتًا للاسترخاء بجوار المسبح على سطح @.",
    "لإقامة مختلفة في ~، يتميز @ بمبنى ملحق دوار يلفت الأنظار.",
    "استمتع بإقامة في @ في ~ مع مسبح خارجي خاص بالفيلا.",
    "في @ في ~، خصص وقتًا للمسبح اللامتناهي والغوص واليوغا.",
    "يقع @ على مسافة قصيرة سيرًا من أوبرا غارنييه ومحطة مترو أوبرا، ما يجعله نقطة انطلاق مناسبة لاستكشاف باريس."
  ],
  "zh": [
    "@的别墅坐落在白色沙滩旁或水上，让你的水畔假期多一份放慢节奏的机会。你可以享受无边泳池、水疗中心、餐厅和酒吧；部分别墅还配有小型泳池。",
    "探索~之后，不妨在@的屋顶泳池旁放松一会儿。",
    "如果想在~体验不一样的住宿，@的旋转附楼颇有特色。",
    "在~入住@，可以在别墅专属的室外泳池旁享受自己的休闲时光。",
    "在~入住@，不妨留出时间体验无边泳池、潜水和瑜伽。",
    "@靠近巴黎歌剧院和Opéra地铁站，适合作为探索巴黎的住宿地点。"
  ],
  "ja": [
    "@では、白い砂浜のそばや水上に位置するヴィラの選択肢があり、島の休日をゆったり楽しむ旅にぴったりです。インフィニティプール、スパ、レストラン、バーで過ごす時間を楽しめるほか、一部のヴィラには小型プールもあります。",
    "~を巡った後は、@の屋上プールでひと息ついてみてください。",
    "~でひと味違う滞在を探しているなら、@の回転する別館が目を引きます。",
    "~の@では、ヴィラ専用の屋外プールで思い思いの時間を過ごせます。",
    "~の@では、インフィニティプールやダイビング、ヨガの時間を作ってみてください。",
    "オペラ・ガルニエとオペラ駅のすぐ近くにある@は、パリを巡る際の便利な拠点です。"
  ],
  "ko": [
    "@의 빌라는 하얀 모래 해변 곁이나 물 위에 자리해, 섬에서 여유롭게 휴가를 보내고 싶은 여행객에게 어울립니다. 인피니티 풀과 스파, 레스토랑, 바에서 시간을 보낼 수 있으며 일부 빌라에는 작은 수영장도 있습니다.",
    "~을 둘러본 뒤 @의 루프탑 수영장 곁에서 잠시 여유를 즐겨 보세요.",
    "~에서 색다른 숙박을 찾고 있다면, @의 회전하는 별관 건물이 눈길을 끕니다.",
    "~의 @에서는 빌라 전용 야외 수영장에서 자신만의 여유를 즐길 수 있습니다.",
    "~의 @에서는 인피니티 풀과 다이빙, 요가를 즐길 시간을 마련해 보세요.",
    "오페라 가르니에와 오페라 지하철역 가까이에 있는 @는 파리를 둘러보기에 편리한 숙박 선택지입니다."
  ],
  "nl": [
    "Bij @ liggen de villa’s naast een wit zandstrand of boven het water, een uitnodiging om het rustig aan te doen op je eilandvakantie. Geniet van de infinitypool, de spa, de restaurants en de bars; sommige villa’s hebben ook een klein dompelbad.",
    "Na een dag ~ verkennen kun je ontspannen bij het zwembad op het dak van @.",
    "Voor een bijzondere verblijfservaring in ~ trekt het draaiende bijgebouw van @ de aandacht.",
    "Geniet tijdens je verblijf bij @ in ~ van het privébuitenzwembad bij de villa.",
    "Maak bij @ in ~ tijd voor de infinitypool, duiken en yoga.",
    "Vlak bij de Opéra Garnier en metrostation Opéra ligt @, een handige uitvalsbasis om Parijs te ontdekken."
  ],
  "nb": [
    "På @ ligger villaene ved en hvit sandstrand eller over vannet, noe som inviterer til en avslappet øyferie. Nyt evighetsbassenget, spaet, restaurantene og barene; enkelte villaer har også et lite basseng.",
    "Etter en dag med å utforske ~ kan du slappe av ved takbassenget på @.",
    "Det roterende tilbygget på @ i ~ gjør seg bemerket for dem som ønsker et litt annerledes opphold.",
    "Nyt et opphold på @ i ~ med et privat utendørsbasseng ved villaen.",
    "På @ i ~ kan du sette av tid til evighetsbassenget, dykking og yoga.",
    "Like ved Opéra Garnier og metrostasjonen Opéra ligger @, et praktisk utgangspunkt for å utforske Paris."
  ],
  "sv": [
    "På @ ligger villorna intill en vit sandstrand eller över vattnet, en inbjudan till en ösemester i lugnare tempo. Njut av infinitypoolen, spaet, restaurangerna och barerna; vissa villor har också en liten pool.",
    "Efter att ha utforskat ~ kan du koppla av vid takpoolen på @.",
    "Den roterande annexbyggnaden på @ är ett ovanligt inslag för dig som vill bo lite annorlunda i ~.",
    "Njut av en vistelse på @ i ~ med en privat utomhuspool vid villan.",
    "På @ i ~ kan du avsätta tid för infinitypoolen, dykning och yoga.",
    "@ ligger nära Opéra Garnier och tunnelbanestationen Opéra – en praktisk utgångspunkt för att upptäcka Paris."
  ],
  "da": [
    "På @ ligger villaerne ved en hvid sandstrand eller over vandet, en invitation til at tage øferien i et roligt tempo. Nyd infinitypoolen, spaen, restauranterne og barerne; nogle villaer har også en lille pool.",
    "Efter at have oplevet ~ kan du slappe af ved poolen på taget af @.",
    "Den roterende anneksbygning på @ er et særligt indslag for dig, der søger et anderledes ophold i ~.",
    "Nyd et ophold på @ i ~ med en privat udendørs pool ved villaen.",
    "På @ i ~ kan du sætte tid af til infinitypoolen, dykning og yoga.",
    "@ ligger tæt på Opéra Garnier og metrostationen Opéra, et praktisk udgangspunkt for at udforske Paris."
  ],
  "fi": [
    "Majoituspaikan @ huvilat sijaitsevat valkoisen hiekkarannan äärellä tai veden päällä, joten saarilomalla voi hidastaa tahtia. Nauti infinity-altaasta, kylpylästä, ravintoloista ja baareista; joissakin huviloissa on myös pieni uima-allas.",
    "Kun olet tutustunut kohteeseen ~, voit rentoutua majoituspaikan @ kattouima-altaalla.",
    "Majoituspaikan @ pyörivä sivurakennus on poikkeuksellinen yksityiskohta kohteessa ~.",
    "Nauti oleskelusta kohteessa ~ majoituspaikassa @, jossa huvilalla on yksityinen ulkoallas.",
    "Majoituspaikassa @ kohteessa ~ voit varata aikaa infinity-altaalle, sukellukselle ja joogalle.",
    "@ sijaitsee aivan Opéra Garnier’n ja Opéran metroaseman lähellä – kätevä lähtökohta Pariisiin tutustumiseen."
  ],
  "pl": [
    "Wille w @ znajdują się przy plaży z białym piaskiem lub nad wodą, zachęcając do wypoczynku na wyspie bez pośpiechu. Wygospodaruj czas na basen infinity, spa, restauracje i bary; niektóre wille mają także małe baseny.",
    "Po zwiedzaniu ~ odpocznij przy basenie na dachu @.",
    "Przy nietypowym pobycie w ~ uwagę przyciąga obrotowy budynek aneksu w @.",
    "Spędź pobyt w @ w ~, korzystając z prywatnego basenu zewnętrznego przy willi.",
    "Podczas pobytu w @ w ~ znajdź czas na basen infinity, nurkowanie i jogę.",
    "@ znajduje się tuż przy Operze Garnier i stacji metra Opéra, co czyni ten hotel dogodnym punktem wyjścia do zwiedzania Paryża."
  ]
};
const alternateNarrative = {
  "en": [
    "At @, % bring a change of pace to your ~ getaway.",
    "At @, families can spend their ~ holiday together with options such as %.",
    "After time exploring ~, unwind at @ with %.",
    "At @, options such as % let you set your own pace in ~.",
    "At @ in ~, % make for a convenient stay between outings."
  ],
  "tr": [
    "@, ~ tatilinde % ile deniz keyfine zaman ayırmak isteyenlere hitap ediyor.",
    "@, ~ tatilinde birlikte vakit geçirmek isteyen ailelere % gibi olanaklar sunuyor.",
    "@, ~ gezisinin temposuna ara vermek isteyenleri % gibi dinlenme seçenekleriyle karşılıyor.",
    "@, ~ konaklamanda günlük düzenini kendi temponda sürdürmene yardımcı olacak % gibi olanaklara sahip.",
    "@, ~ seyahatinde % ile konaklamanı daha rahat planlamana yardımcı oluyor."
  ],
  "de": [
    "Bei @ sorgen % für Abwechslung im Urlaub in ~.",
    "Bei @ stehen Familien im Urlaub in ~ Möglichkeiten wie % zur Verfügung.",
    "Nach Ausflügen in ~ kannst du bei @ mit % entspannen.",
    "Bei @ kannst du mit % deinen Tagesablauf in ~ selbst gestalten.",
    "Bei @ in ~ sorgen % für einen angenehmen Aufenthalt zwischen Ausflügen."
  ],
  "fr": [
    "Chez @, des options telles que % donnent un autre rythme à tes vacances à ~.",
    "Pour les familles en voyage à ~, @ propose des options comme %.",
    "Après avoir découvert ~, détends-toi chez @ avec des options comme %.",
    "Avec une offre comme %, @ te permet d’organiser ton séjour à ~ à ton rythme.",
    "Chez @ à ~, tu peux profiter de services tels que % entre tes sorties."
  ],
  "es": [
    "En @, opciones como % le dan otro ritmo a tus vacaciones en ~.",
    "En @, las familias que visitan ~ cuentan con opciones como % para pasar tiempo juntas.",
    "Después de explorar ~, relájate en @ con opciones como %.",
    "En @, opciones como % te permiten organizar tu estancia en ~ a tu ritmo.",
    "En @, en ~, puedes aprovechar opciones como % entre tus salidas."
  ],
  "it": [
    "Da @, opzioni come % danno un ritmo diverso alla tua vacanza a ~.",
    "Per le famiglie in viaggio a ~, @ propone possibilità come % per trascorrere del tempo insieme.",
    "Dopo aver esplorato ~, rilassati da @ con possibilità come %.",
    "Da @, opzioni come % ti permettono di organizzare il soggiorno a ~ secondo i tuoi ritmi.",
    "Da @ a ~, puoi usufruire di servizi come % tra un’uscita e l’altra."
  ],
  "pt": [
    "Em @, opções como % dão outro ritmo às férias em ~.",
    "Em @, famílias que visitam ~ encontram opções como % para passar um tempo juntas.",
    "Depois de explorar ~, descanse em @ com opções como %.",
    "Em @, opções como % ajudam você a organizar a estadia em ~ no seu ritmo.",
    "Em @, em ~, aproveite opções como % entre os passeios."
  ],
  "ru": [
    "В @ такие возможности, как %, разнообразят отдых в ~.",
    "В @ семьи, путешествующие в ~, могут провести время вместе благодаря таким возможностям, как %.",
    "После прогулок по ~ отдохни в @: здесь есть такие возможности, как %.",
    "В @ такие удобства, как %, помогут устроить пребывание в ~ в своём ритме.",
    "В @ во время поездки в ~ можно воспользоваться такими удобствами, как %."
  ],
  "ar": [
    "في @ تضفي خيارات مثل % إيقاعًا مختلفًا على عطلتك في ~.",
    "في @ تجد العائلات التي تزور ~ خيارات لقضاء الوقت معًا مثل %.",
    "بعد استكشاف ~، يمكنك الاسترخاء في @ مع خيارات مثل %.",
    "في @ تساعدك مرافق مثل % على تنظيم إقامتك في ~ على وتيرتك.",
    "بين جولاتك في ~، يمكنك الاستفادة من مرافق مثل % في @."
  ],
  "zh": [
    "@的%等设施为你在~的假期增添不同的休闲选择。",
    "一家人到~旅行时，@的%等设施为共同度过时光提供了选择。",
    "探索~之余，可以在@利用%等设施放松身心。",
    "@的%等便利设施有助于你按自己的节奏安排~的住宿。",
    "在~游览之余，可以利用@的%等便利设施安排休息。"
  ],
  "ja": [
    "@の%などは~での休日の過ごし方に変化を添えてくれます。",
    "~へ家族で出かけるなら、@の%などを利用して一緒に過ごす時間を作れます。",
    "~を巡った後は、@の%などでひと息ついてみてください。",
    "@の%などを活用しながら、~での滞在を自分のペースで組み立てられます。",
    "~を訪れる際は、@の%などを利用しながら滞在を計画できます。"
  ],
  "ko": [
    "@의 % 등은 ~ 휴가를 다채롭게 즐길 수 있는 선택지를 제공합니다.",
    "~으로 가족 여행을 떠난다면 @의 % 등으로 함께 시간을 보낼 수 있습니다.",
    "~을 둘러본 뒤에는 @의 % 등을 이용해 잠시 쉬어갈 수 있습니다.",
    "@의 % 등의 시설을 활용하며 ~에서 자신만의 일정을 꾸려 보세요.",
    "~을 여행하면서 @의 % 등의 편의 시설을 이용할 수 있습니다."
  ],
  "nl": [
    "Bij @ zorgen opties zoals % voor afwisseling tijdens je vakantie in ~.",
    "Bij @ kunnen gezinnen op reis in ~ samen tijd doorbrengen met mogelijkheden zoals %.",
    "Na een dag ~ verkennen kun je bij @ ontspannen met opties zoals %.",
    "Bij @ helpen mogelijkheden zoals % je om je verblijf in ~ in je eigen tempo te organiseren.",
    "Bij @ in ~ kun je tussen uitstapjes gebruikmaken van voorzieningen zoals %."
  ],
  "nb": [
    "På @ gir muligheter som % variasjon i ferien i ~.",
    "På @ kan familier på reise til ~ tilbringe tid sammen med muligheter som %.",
    "Etter å ha utforsket ~ kan du slappe av på @ med muligheter som %.",
    "På @ kan du forme oppholdet i ~ i ditt eget tempo med muligheter som %.",
    "På @ i ~ kan du benytte fasiliteter som % mellom utfluktene."
  ],
  "sv": [
    "På @ ger möjligheter som % omväxling under semestern i ~.",
    "På @ kan familjer på resa till ~ tillbringa tid tillsammans med alternativ som %.",
    "Efter att ha utforskat ~ kan du koppla av på @ med möjligheter som %.",
    "På @ kan du forma vistelsen i ~ i din egen takt med alternativ som %.",
    "På @ i ~ kan du använda faciliteter som % mellan utflykterna."
  ],
  "da": [
    "På @ giver muligheder som % afveksling på ferien i ~.",
    "På @ kan familier på rejse til ~ tilbringe tid sammen med muligheder som %.",
    "Efter at have udforsket ~ kan du slappe af på @ med muligheder som %.",
    "På @ kan du tilrettelægge opholdet i ~ i dit eget tempo med muligheder som %.",
    "På @ i ~ kan du benytte faciliteter som % mellem udflugterne."
  ],
  "fi": [
    "Majoituspaikassa @ voit tuoda vaihtelua lomaan kohteessa ~ esimerkiksi mukavuuksilla, kuten %.",
    "Perheen yhteisiä lomahetkiä kohteessa ~ täydentävät majoituspaikan @ mukavuudet, kuten %.",
    "Kun olet tutustunut kohteeseen ~, voit rentoutua majoituspaikan @ mukavuuksien, kuten %, parissa.",
    "Majoituspaikan @ mukavuudet, kuten %, auttavat järjestämään oleskelun kohteessa ~ omassa tahdissasi.",
    "Majoituspaikassa @ voit hyödyntää retkien välissä kohteessa ~ mukavuuksia, kuten %."
  ],
  "pl": [
    "W @ takie możliwości jak % urozmaicą wypoczynek w ~.",
    "Podczas rodzinnego wyjazdu do ~, w @ wspólny czas można spędzić, korzystając z takich udogodnień jak %.",
    "Po zwiedzaniu ~ odpocznij w @, korzystając z takich udogodnień jak %.",
    "W @ takie udogodnienia jak % pomagają zaplanować pobyt w ~ we własnym tempie.",
    "W @ podczas podróży do ~ możesz korzystać z takich udogodnień jak %."
  ]
};
const englishFeatures = ["a private beach","a water park","water slides","a children’s pool","an indoor pool","an outdoor pool","a tennis court","a Turkish bath","a sauna","a spa","a fitness room","a garden","a terrace","balconies","air conditioning","a restaurant","room service","private parking","Wi-Fi","family rooms","kitchen facilities","24-hour reception","a swimming pool","a bar","a nightclub","massage treatments","a swimming platform"];
const list = (lang, items) => new Intl.ListFormat(lang).format(items);
const featureTerms = (lang) => lang === 'en' ? englishFeatures : locales[lang].terms;
const insert = (template, name, place, features = '', lang='en') => {
  const value=template.replace(/[@~%]/g, char=>({ '@':name, '~':place, '%':features })[char]);
  // A localized sentence may start with a list placeholder (for example Turkish).
  return value[0].toLocaleUpperCase(lang)+value.slice(1);
};

export function highlightSentence(lang, ids) {
  if (!detailLabels[lang] || detailLabels[lang].length !== detailEvidence.length || ids.some(i => !detailLabels[lang][i])) throw Error('Missing hotel highlight translation '+lang);
  if (!ids.length) return '';
  return insert(travelNarrative[lang][8],'','',list(lang,ids.slice(0,3).map(i=>detailLabels[lang][i])),lang);
}

export function amenitySentence(lang, ids) {
  const {terms}=locales[lang];
  if (!ids.length || ids.some(i=>!terms[i])) throw Error('Missing amenity translation '+lang);
  return insert(travelNarrative[lang][9],'','',list(lang,ids.slice(0,3).map(i=>featureTerms(lang)[i])),lang);
}

export function summary(lang, name, area, ids, description = '') {
  const terms = featureTerms(lang);
  if (terms.length !== evidence.length || ids.some(i=>!terms[i])) throw Error('Missing hotel translation '+lang);
  const narratives = travelNarrative[lang], alternate = alternateNarrative[lang], signatures=signatureNarrative[lang];
  if (narratives?.length !== 10 || alternate?.length !== 5 || signatures?.length !== 6) throw Error('Missing narrative '+lang);
  const details = hotelHighlights(description);
  const place = area.split(' / ')[0];
  const region = place.includes(', ') ? place.split(', ').at(-1) : place;
  const signaturePlace = lang === 'tr' ? region : place;
  // White beach, overwater villa options, some villa plunge pools, shared infinity
  // pool and dining/wellness amenities must ALL be confirmed for this story.
  const maldives = new Set(['Maldives','Maldivler','Malediven','Мальдивы','Maldivas','Maldive','المالديف','马尔代夫','モルディブ','몰디브','Malediwy','Maldiven','Maldivene','Maldiverne','Maldiverna','Malediivit']);
  if (maldives.has(region) && [0,1,3,17].every(i=>details.includes(i)) && [9,15,23].every(i=>ids.includes(i))) {
    return insert(signatures[0], name, signaturePlace, '', lang);
  }
  const group = ids.includes(20) ? 3 :
    ids.some(i=>[1,2,3,19].includes(i)) || details.includes(5) ? 1 :
    ids.some(i=>[0,26].includes(i)) || details.some(i=>[0,6,17].includes(i)) ? 0 :
    ids.some(i=>[7,8,9,25].includes(i)) ? 2 : 4;
  const preferences = [[0,26,5,4,22,12,9,15],[1,2,3,19,5,4,22,6,15],[9,7,8,25,4,5,22,10],[20,19,18,17,12,13],[15,23,5,4,9,18,12,10]][group];
  // Match the previous factual amenity selection so a prose rewrite does not
  // discard verified details. Specific pool descriptions replace equivalent
  // generic ones only to avoid duplication or removing seasonal qualifiers.
  const core=ids.slice(0,details.length ? 5 : 7);
  const order=[...preferences.filter(i=>core.includes(i)),...core.filter(i=>!preferences.includes(i))];
  const originalDetails=details.slice(0,3);
  let first, covered=[], used=[];
  if (details.includes(19)) {
    first=insert(signatures[2],name,signaturePlace,'',lang); covered=[19];
  } else if (details.includes(2)) {
    first=insert(signatures[1],name,signaturePlace,'',lang); covered=[2];
  } else if (details.includes(18)) {
    first=insert(signatures[3],name,signaturePlace,'',lang); covered=[18];
  } else if ([3,7,8].every(i=>details.includes(i))) {
    first=insert(signatures[4],name,signaturePlace,'',lang); covered=[3,7,8];
  } else if (description.split(/[.!?;\n]/).some(part=>!exclusions.test(part) && /\blocated\s+just\s+100 ft from the Opéra Garnier and Opera Metro Station\b/i.test(part))) {
    first=insert(signatures[5],name,signaturePlace,'',lang);
  } else {
    let leadCandidates=order.filter(i=>!(originalDetails.includes(20) && [5,22].includes(i)));
    used=leadCandidates.slice(0,2);
    if (used.length<2)used=order.slice(0,2);
    // A deterministic choice provides variation without random copy churn.
    const variation=Array.from(name).reduce((sum,c)=>sum+c.codePointAt(0),0)%2;
    first=insert(variation ? alternate[group] : narratives[group],name,signaturePlace,list(lang,used.map(i=>terms[i])),lang);
  }
  const remaining=order.filter(i=>!used.includes(i) && !((covered.includes(2)||covered.includes(18)||covered.includes(3)) && [5,22].includes(i))
      && !(originalDetails.includes(20) && [5,22].includes(i)));
  const more=originalDetails.filter(i=>!covered.includes(i));
  const practical=remaining.some(i=>[17,18,21].includes(i)) || more.some(i=>[13,14,15].includes(i));
  const ending=practical ? 5 : group===4 ? 7 : 6;
  const coreLabels=remaining.map(i=>terms[i]), detailList=more.map(i=>detailLabels[lang][i]);
  const joined=[...coreLabels,...detailList];
  if (joined.length<=4) return first+(joined.length ? ' '+insert(narratives[ending],name,signaturePlace,list(lang,joined),lang) : '');
  // Keep each sentence readable rather than accumulating a long inventory.
  const firstPart=coreLabels.length>=2 ? coreLabels.slice(0,Math.min(4,coreLabels.length)) : joined.slice(0,3);
  const secondPart=joined.slice(firstPart.length);
  return first+' '+insert(narratives[ending],name,signaturePlace,list(lang,firstPart),lang)
    +(secondPart.length ? ' '+insert(narratives[ending===7 ? 5 : 7],name,signaturePlace,list(lang,secondPart),lang) : '');
}
