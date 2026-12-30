import { dubaiGuide } from './dubai-guide.js';
import { dubaiPath, antalyaPath, tronPath, comparisonPath, cryptoPath, articlePath, stories, cover, cryptoCover, comparisonCover, tronCover } from './blog.js';
import { guides } from './crypto-guide.js';
import { tronGuide } from './tron-guide.js';
import { comparison } from './comparison.js';

export const labels = {
  "en": {
    "all": "All",
    "hotels": "Hotels & Resorts",
    "crypto": "Crypto Travel",
    "tips": "Travel Tips",
    "guides": "Travel Guides"
  },
  "tr": {
    "all": "Tümü",
    "hotels": "Oteller ve Tatil Köyleri",
    "crypto": "Kripto ile Seyahat",
    "tips": "Seyahat İpuçları",
    "guides": "Destinasyon Rehberleri"
  },
  "de": {
    "all": "Alle",
    "hotels": "Hotels & Resorts",
    "crypto": "Reisen mit Krypto",
    "tips": "Reisetipps",
    "guides": "Reiseführer"
  },
  "fr": {
    "all": "Tout",
    "hotels": "Hôtels et resorts",
    "crypto": "Voyager en crypto",
    "tips": "Conseils de voyage",
    "guides": "Guides de voyage"
  },
  "es": {
    "all": "Todo",
    "hotels": "Hoteles y resorts",
    "crypto": "Viajes con cripto",
    "tips": "Consejos de viaje",
    "guides": "Guías de viaje"
  },
  "it": {
    "all": "Tutti",
    "hotels": "Hotel e resort",
    "crypto": "Viaggi con criptovalute",
    "tips": "Consigli di viaggio",
    "guides": "Guide di viaggio"
  },
  "pt": {
    "all": "Todos",
    "hotels": "Hotéis e resorts",
    "crypto": "Viagens com cripto",
    "tips": "Dicas de viagem",
    "guides": "Guias de viagem"
  },
  "ru": {
    "all": "Все",
    "hotels": "Отели и курорты",
    "crypto": "Путешествия с криптовалютой",
    "tips": "Советы туристам",
    "guides": "Путеводители"
  },
  "ar": {
    "all": "الكل",
    "hotels": "فنادق ومنتجعات",
    "crypto": "السفر بالعملات الرقمية",
    "tips": "نصائح السفر",
    "guides": "أدلة السفر"
  },
  "zh": {
    "all": "全部",
    "hotels": "酒店与度假村",
    "crypto": "加密货币旅行",
    "tips": "旅行贴士",
    "guides": "目的地指南"
  },
  "ja": {
    "all": "すべて",
    "hotels": "ホテルとリゾート",
    "crypto": "暗号資産で旅する",
    "tips": "旅のヒント",
    "guides": "旅行ガイド"
  },
  "ko": {
    "all": "전체",
    "hotels": "호텔 및 리조트",
    "crypto": "암호화폐 여행",
    "tips": "여행 팁",
    "guides": "여행 가이드"
  },
  "nl": {
    "all": "Alles",
    "hotels": "Hotels en resorts",
    "crypto": "Reizen met crypto",
    "tips": "Reistips",
    "guides": "Reisgidsen"
  },
  "nb": {
    "all": "Alle",
    "hotels": "Hoteller og resorter",
    "crypto": "Reise med krypto",
    "tips": "Reisetips",
    "guides": "Reiseguider"
  },
  "sv": {
    "all": "Alla",
    "hotels": "Hotell och resorter",
    "crypto": "Resa med krypto",
    "tips": "Restips",
    "guides": "Reseguider"
  },
  "da": {
    "all": "Alle",
    "hotels": "Hoteller og resorts",
    "crypto": "Rejs med krypto",
    "tips": "Rejsetips",
    "guides": "Rejseguider"
  },
  "fi": {
    "all": "Kaikki",
    "hotels": "Hotellit ja lomakeskukset",
    "crypto": "Matkailu kryptovaluutalla",
    "tips": "Matkavinkit",
    "guides": "Matkaoppaat"
  },
  "pl": {
    "all": "Wszystkie",
    "hotels": "Hotele i kurorty",
    "crypto": "Podróże z kryptowalutami",
    "tips": "Porady podróżnicze",
    "guides": "Przewodniki"
  }
};

export const antalyaStories = {
  "en": {
    "title": "Three luxury hotels in Antalya for summer 2027",
    "intro": "A morning in the park, an afternoon on the slides or a whole day at the beach? Compare three five-star stays around Konyaaltı.",
    "alt": "Illustration of the Konyaaltı coast",
    "rixos": "Start the day near Atatürk Culture Park. If you plan to spend evenings on the balcony, compare side sea views with panoramic views before paying extra.",
    "sealife": "The beach is across the road. For a family trip, check the water slide schedule for your dates and whether the room has separate beds for the children.",
    "mega": "Planning lunch by the sea? Check which services at Allatra Beach & Bistro your rate covers, especially drinks and snacks.",
    "walk": "Two laughing children running ahead of their parents on the seafront, illustration",
    "check": "Compare the full stay for the same dates and guests, including meals, taxes and cancellation terms."
  },
  "tr": {
    "title": "2027 yazı için Antalya’da üç lüks otel",
    "intro": "Sabah parkta yürüyüş, öğleden sonra su kaydırakları ya da bütün gün plaj keyfi… Konyaaltı çevresindeki üç beş yıldızlı otelden hangisi sana uygun?",
    "alt": "Konyaaltı sahilinin temsili kuş bakışı görünümü",
    "rixos": "Sabah yürüyüşünü Atatürk Kültür Parkı çevresinde yapmak istiyorsan konumuyla öne çıkıyor. Akşamları balkonda geçireceksen oda seçerken yandan deniz manzarasıyla panoramik manzara arasındaki farkı fotoğraflardan kontrol et.",
    "sealife": "Plaja ulaşmak için yolun karşısına geçiyorsun. Çocuklarla gideceksen kaydırakların hangi saatlerde açık olduğunu ve odada çocuklar için ayrı yatak bulunup bulunmadığını önceden sor.",
    "mega": "Öğle yemeği için sahilden ayrılmak istemiyorsan Allatra Beach & Bistro’daki hangi yiyecek ve içeceklerin konaklama paketine dahil olduğunu kontrol et.",
    "walk": "Sahilde anne ve babalarının önünde neşeyle koşan iki çocuk, temsili görsel",
    "check": "Üç oteli aynı tarihler ve kişi sayısıyla karşılaştır. Tüm konaklamanın vergiler dahil toplamına, öğünlere ve ücretsiz iptal süresine birlikte bak."
  },
  "de": {
    "title": "Drei Luxushotels in Antalya für den Sommer 2027",
    "intro": "Ein Spaziergang im Park, Wasserrutschen oder ein Strandtag? Drei Fünfsternehotels rund um Konyaaltı im Vergleich.",
    "alt": "Illustration der Küste von Konyaaltı",
    "rixos": "Der Atatürk-Kulturpark liegt in der Nähe. Wer abends auf dem Balkon sitzt, sollte seitlichen Meerblick und Panoramablick vergleichen.",
    "sealife": "Der Strand liegt gegenüber auf der anderen Straßenseite. Erkundige dich nach den Betriebszeiten der Rutschen und eigenen Betten für die Kinder.",
    "mega": "Prüfe vor dem Strandtag, welche Getränke und Snacks im Allatra Beach & Bistro im Preis enthalten sind.",
    "walk": "Zwei lachende Kinder laufen ihren Eltern am Meer voraus, Illustration",
    "check": "Vergleiche den Gesamtpreis für dieselben Reisedaten und Gäste samt Steuern, Verpflegung und Stornobedingungen."
  },
  "fr": {
    "title": "Trois hôtels de luxe à Antalya pour l’été 2027",
    "intro": "Balade au parc, toboggans ou journée à la plage ? Trois cinq-étoiles autour de Konyaaltı à comparer.",
    "alt": "Illustration du littoral de Konyaaltı",
    "rixos": "Le parc culturel Atatürk est tout proche. Pour vos soirées au balcon, comparez la vue latérale sur mer et la vue panoramique.",
    "sealife": "La plage est de l’autre côté de la route. Vérifiez les horaires des toboggans et la présence de lits séparés pour les enfants.",
    "mega": "Pour déjeuner au bord de l’eau, vérifiez les plats et boissons inclus dans votre formule à l’Allatra Beach & Bistro.",
    "walk": "Deux enfants rieurs courent devant leurs parents en bord de mer, illustration",
    "check": "À dates et voyageurs identiques, comparez le total du séjour, taxes comprises, les repas et les conditions d’annulation."
  },
  "es": {
    "title": "Tres hoteles de lujo en Antalya para el verano de 2027",
    "intro": "¿Paseo por el parque, toboganes o playa? Compara tres hoteles de cinco estrellas cerca de Konyaaltı.",
    "alt": "Ilustración de la costa de Konyaaltı",
    "rixos": "El parque cultural Atatürk queda cerca. Si vas a pasar la tarde en el balcón, compara la vista lateral al mar con la panorámica.",
    "sealife": "La playa está al otro lado de la carretera. Consulta los horarios de los toboganes y si hay camas separadas para los niños.",
    "mega": "Para comer junto al mar, pregunta qué platos y bebidas de Allatra Beach & Bistro incluye tu tarifa.",
    "walk": "Dos niños sonrientes corren delante de sus padres junto al mar, ilustración",
    "check": "Para las mismas fechas y huéspedes, compara el total con impuestos, las comidas y las condiciones de cancelación."
  },
  "it": {
    "title": "Tre hotel di lusso ad Antalya per l’estate 2027",
    "intro": "Passeggiata al parco, scivoli o spiaggia? Confronta tre cinque stelle nella zona di Konyaaltı.",
    "alt": "Illustrazione della costa di Konyaaltı",
    "rixos": "Il parco culturale Atatürk è vicino. Per le serate sul balcone confronta la vista mare laterale con quella panoramica.",
    "sealife": "La spiaggia è dall’altra parte della strada. Verifica gli orari degli scivoli e la disponibilità di letti separati per i bambini.",
    "mega": "Per pranzare sul mare controlla quali piatti e bevande di Allatra Beach & Bistro sono inclusi nella tariffa.",
    "walk": "Due bambini sorridenti corrono davanti ai genitori sul lungomare, illustrazione",
    "check": "A parità di date e ospiti confronta il totale con tasse, pasti e condizioni di cancellazione."
  },
  "pt": {
    "title": "Três hotéis de luxo em Antália para o verão de 2027",
    "intro": "Passeio no parque, toboáguas ou praia? Compare três hotéis cinco estrelas na região de Konyaaltı.",
    "alt": "Ilustração da costa de Konyaaltı",
    "rixos": "O parque cultural Atatürk fica perto. Para curtir a varanda à noite, compare a vista lateral do mar com a panorâmica.",
    "sealife": "A praia fica do outro lado da rua. Confira os horários dos toboáguas e se há camas separadas para as crianças.",
    "mega": "Para almoçar à beira-mar, veja quais pratos e bebidas do Allatra Beach & Bistro estão incluídos na tarifa.",
    "walk": "Duas crianças sorridentes correm à frente dos pais à beira-mar, ilustração",
    "check": "Para as mesmas datas e hóspedes, compare o total com impostos, refeições e regras de cancelamento."
  },
  "ru": {
    "title": "Три роскошных отеля Антальи на лето 2027 года",
    "intro": "Прогулка в парке, водные горки или день на пляже? Сравним три пятизвёздочных отеля в районе Коньяалты.",
    "alt": "Побережье Коньяалты, иллюстрация",
    "rixos": "Рядом находится парк культуры Ататюрка. Если планируете проводить вечера на балконе, сравните боковой и панорамный вид на море.",
    "sealife": "Пляж через дорогу. Уточните часы работы горок и наличие отдельных кроватей для детей.",
    "mega": "Для обеда на берегу узнайте, какие блюда и напитки в Allatra Beach & Bistro входят в тариф.",
    "walk": "Двое весёлых детей бегут впереди родителей по набережной, иллюстрация",
    "check": "На одни и те же даты и число гостей сравните итог с налогами, питание и условия отмены."
  },
  "ar": {
    "title": "ثلاثة فنادق فاخرة في أنطاليا لصيف 2027",
    "intro": "نزهة في الحديقة أم منزلقات مائية أم يوم على الشاطئ؟ قارن بين ثلاثة فنادق من فئة خمس نجوم قرب كونيالتي.",
    "alt": "رسم توضيحي لساحل كونيالتي",
    "rixos": "يقع الفندق قرب حديقة أتاتورك الثقافية. إذا كنت تفضل قضاء المساء في الشرفة فقارن بين الإطلالة البحرية الجانبية والبانورامية.",
    "sealife": "يقع الشاطئ على الجانب الآخر من الطريق. تحقّق من ساعات تشغيل المنزلقات وتوافر أسرّة منفصلة للأطفال.",
    "mega": "لتناول الغداء على البحر اسأل عن الأطباق والمشروبات التي يشملها السعر في Allatra Beach & Bistro.",
    "walk": "رسم توضيحي لطفلين يركضان بفرح أمام والديهما على الكورنيش",
    "check": "قارن التكلفة الإجمالية مع الضرائب والوجبات وشروط الإلغاء لنفس التواريخ وعدد الضيوف."
  },
  "zh": {
    "title": "2027年夏天，安塔利亚三家豪华酒店怎么选？",
    "intro": "公园散步、水滑梯还是海滩度假？比较科尼亚阿尔特附近的三家五星级酒店。",
    "alt": "科尼亚阿尔特海岸示意图",
    "rixos": "酒店靠近阿塔图尔克文化公园。喜欢傍晚在阳台休息的话，先比较侧海景和全景房的视野。",
    "sealife": "过马路就是海滩。带孩子出行前，确认水滑梯开放时间和儿童独立床位。",
    "mega": "想在海边吃午饭？请确认房价包含 Allatra Beach & Bistro 的哪些餐点和饮品。",
    "walk": "两个孩子笑着跑在父母前面的海滨步道示意图",
    "check": "按相同日期和人数比较含税总价、餐食及取消条款。"
  },
  "ja": {
    "title": "2027年夏、アンタルヤで選ぶ高級ホテル3軒",
    "intro": "公園の散歩、ウォータースライダー、それともビーチ？コンヤアルトゥ周辺の5つ星ホテルを比較します。",
    "alt": "コンヤアルトゥ海岸のイメージ図",
    "rixos": "アタテュルク文化公園が近く、朝の散歩に便利です。夕方をバルコニーで過ごすなら、海が横に見える部屋とパノラマビューの違いを確認しましょう。",
    "sealife": "ビーチは道路の向かい側。スライダーの営業時間と子ども用の独立したベッドの有無を確認しましょう。",
    "mega": "海辺で昼食を楽しむなら、Allatra Beach & Bistro のどの料理や飲み物が料金に含まれるか確認しましょう。",
    "walk": "海辺の遊歩道で両親の前を笑顔で走る子どもたちのイメージ図",
    "check": "同じ日程と人数で、税込総額と食事、キャンセル条件を比べましょう。"
  },
  "ko": {
    "title": "2027년 여름 안탈리아 럭셔리 호텔 3곳",
    "intro": "공원 산책, 워터슬라이드, 해변 휴식 중 무엇이 좋으세요? 콘야알트 인근 5성급 호텔을 비교해 보세요.",
    "alt": "콘야알트 해안 예시 이미지",
    "rixos": "아타튀르크 문화공원이 가까워요. 저녁에 발코니를 즐기려면 측면 바다 전망과 파노라마 전망을 비교하세요.",
    "sealife": "길 건너편에 해변이 있어요. 슬라이드 운영 시간과 어린이용 별도 침대를 확인하세요.",
    "mega": "바다를 보며 점심을 먹으려면 Allatra Beach & Bistro에서 어떤 음식과 음료가 요금에 포함되는지 확인하세요.",
    "walk": "바닷가 산책로에서 부모님 앞을 신나게 달리는 두 아이의 예시 이미지",
    "check": "같은 날짜와 인원으로 세금 포함 총액, 식사 및 취소 조건을 비교하세요."
  },
  "nl": {
    "title": "Drie luxe hotels in Antalya voor de zomer van 2027",
    "intro": "Wandelen in het park, waterglijbanen of een stranddag? Vergelijk drie vijfsterrenhotels rond Konyaaltı.",
    "alt": "Illustratie van de kust van Konyaaltı",
    "rixos": "Het Atatürk Cultuurpark ligt dichtbij. Zit je graag op het balkon? Vergelijk zijdelings zeezicht met panoramisch uitzicht.",
    "sealife": "Het strand ligt aan de overkant. Vraag naar de openingstijden van de glijbanen en aparte bedden voor kinderen.",
    "mega": "Bekijk voor een lunch aan zee welke gerechten en drankjes bij Allatra Beach & Bistro zijn inbegrepen.",
    "walk": "Twee lachende kinderen rennen voor hun ouders uit langs zee, illustratie",
    "check": "Vergelijk voor dezelfde data en gasten de totaalprijs inclusief belasting, maaltijden en annuleringsvoorwaarden."
  },
  "nb": {
    "title": "Tre luksushoteller i Antalya sommeren 2027",
    "intro": "Parktur, vannsklier eller strandliv? Sammenlign tre femstjerners hoteller ved Konyaaltı.",
    "alt": "Illustrasjon av kysten ved Konyaaltı",
    "rixos": "Atatürk kulturpark ligger i nærheten. For kvelder på balkongen kan du sammenligne delvis havutsikt med panoramautsikt.",
    "sealife": "Stranden ligger på andre siden av veien. Sjekk åpningstidene for vannskliene og om barna får egne senger.",
    "mega": "Sjekk hvilke retter og drikker på Allatra Beach & Bistro som er inkludert før du planlegger lunsj ved sjøen.",
    "walk": "To glade barn løper foran foreldrene ved sjøen, illustrasjon",
    "check": "Sammenlign totalpris med avgifter, måltider og avbestillingsvilkår for samme datoer og gjester."
  },
  "sv": {
    "title": "Tre lyxhotell i Antalya sommaren 2027",
    "intro": "Parkpromenad, vattenrutschkanor eller strandliv? Jämför tre femstjärniga hotell vid Konyaaltı.",
    "alt": "Illustration av kusten vid Konyaaltı",
    "rixos": "Atatürks kulturpark ligger nära. För kvällar på balkongen är det värt att jämföra begränsad havsutsikt med panoramautsikt.",
    "sealife": "Stranden ligger tvärs över vägen. Kontrollera öppettiderna för vattenrutschkanorna och om barnen får egna sängar.",
    "mega": "Inför lunchen vid havet kan du fråga vilka rätter och drycker på Allatra Beach & Bistro som ingår.",
    "walk": "Två glada barn springer framför sina föräldrar vid havet, illustration",
    "check": "Jämför totalpris med skatter, måltider och avbokningsvillkor för samma datum och gäster."
  },
  "da": {
    "title": "Tre luksushoteller i Antalya i sommeren 2027",
    "intro": "Parktur, vandrutsjebaner eller strandliv? Sammenlign tre femstjernede hoteller ved Konyaaltı.",
    "alt": "Illustration af kysten ved Konyaaltı",
    "rixos": "Atatürks kulturpark ligger tæt på. Til aftener på altanen kan du sammenligne delvis havudsigt med panoramaudsigt.",
    "sealife": "Stranden ligger på den anden side af vejen. Tjek åbningstiderne for vandrutsjebanerne og separate senge til børnene.",
    "mega": "Spørg hvilke retter og drikkevarer på Allatra Beach & Bistro der er inkluderet, hvis du vil spise ved havet.",
    "walk": "To glade børn løber foran deres forældre ved havet, illustration",
    "check": "Sammenlign samlet pris med afgifter, måltider og afbestillingsvilkår for samme datoer og gæster."
  },
  "fi": {
    "title": "Kolme luksushotellia Antalyassa kesällä 2027",
    "intro": "Puistokävely, vesiliukumäkiä vai rantapäivä? Vertaa kolmea viiden tähden hotellia Konyaaltın lähellä.",
    "alt": "Kuvituskuva Konyaaltın rannikosta",
    "rixos": "Atatürkin kulttuuripuisto on lähellä. Jos vietät iltaa parvekkeella, vertaa osittaista merinäköalaa panoraamanäkymään.",
    "sealife": "Ranta on tien toisella puolella. Tarkista vesiliukumäkien aukioloajat ja lasten omat vuoteet.",
    "mega": "Jos syöt lounasta rannalla, tarkista, mitkä Allatra Beach & Bistron ruoat ja juomat kuuluvat hintaan.",
    "walk": "Kaksi iloista lasta juoksee vanhempiensa edellä rantakadulla, kuvituskuva",
    "check": "Vertaa samoilla päivillä ja henkilömäärällä verollista kokonaishintaa, aterioita ja peruutusehtoja."
  },
  "pl": {
    "title": "Trzy luksusowe hotele w Antalyi na lato 2027",
    "intro": "Spacer po parku, zjeżdżalnie czy dzień na plaży? Porównaj trzy pięciogwiazdkowe hotele w okolicy Konyaaltı.",
    "alt": "Ilustracja wybrzeża Konyaaltı",
    "rixos": "W pobliżu jest park kultury Atatürka. Jeśli lubisz wieczory na balkonie, porównaj boczny widok na morze z panoramicznym.",
    "sealife": "Plaża jest po drugiej stronie ulicy. Sprawdź godziny otwarcia zjeżdżalni i dostępność osobnych łóżek dla dzieci.",
    "mega": "Przed obiadem nad morzem sprawdź, które dania i napoje w Allatra Beach & Bistro obejmuje cena.",
    "walk": "Dwoje roześmianych dzieci biegnie przed rodzicami nad morzem, ilustracja",
    "check": "Dla tych samych dat i liczby gości porównaj cenę z podatkami, posiłki i warunki anulowania."
  }
};

export const journal = {
  [dubaiPath]: { category:'guides', image:'/images/dubai-infinity.webp', copy:dubaiGuide },
  [antalyaPath]: { category:'hotels', image:'/images/antalya-coast.webp', copy:antalyaStories },
  [tronPath]: { category:'crypto', image:tronCover, copy:tronGuide },
  [comparisonPath]: { category:'crypto', image:comparisonCover, copy:comparison },
  [cryptoPath]: { category:'crypto', image:cryptoCover, copy:guides },
  [articlePath]: { category:'tips', image:cover, copy:stories },
};
export const topics = ['all', ...new Set(Object.values(journal).map(post => post.category))];
