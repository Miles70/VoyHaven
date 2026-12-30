import { bookingCopy } from "../../shared/home-booking-copy.js";
import { supportedLanguages } from "../../shared/languages.js";
import { additionalTranslations } from "./extended/index.js";
// About-page copy describes current product capabilities, without unverified
// customer counts, awards or promises about prices or support hours.
const aboutTranslations = {
  tr: {
    eyebrow: "VoyHaven Hakkında", title: "Dünya seni bekliyor.", accent: "Yolculuğunu kendin seç.",
    intro: "VoyHaven, konaklama ve uçuş seçeneklerini tek yerde buluşturan bir seyahat platformudur. Gideceğin yerdeki otelleri karşılaştırabilir, uçuş arayabilir ve uygun rezervasyonlarda kartla ya da kriptoyla ödeme yapabilirsin.",
    hotelCta: "Otelleri keşfet", flightCta: "Uçuşları araştır", imageLabel: "Yeni rotalara doğru", imageText: "Keşfet. Seç. Yola çık.",
    facts: ["17 dilde keşif", "Kart ve kripto seçenekleri", "Hesap içi destek"],
    storyLabel: "Konaklama ağımız", storyTitle: "Dünya genelinde 2.000.000+ otel ve konaklama tesisi",
    storyBody: "Bir şehir otelini incelerken kahvaltının fiyata dahil olup olmadığını, bir sahil tatili planlarken de son ücretsiz iptal tarihini bilmek istersin. VoyHaven’da tarihlerine uygun odaları bu ayrıntılarla ve konaklamanın toplam fiyatıyla birlikte görebilirsin.",
    valuesTitle: "Her adımda daha net.",
    values: [["Karşılaştırabileceğin bilgiler", "Oda türü, yemek planı, iptal koşulları ve konaklama toplamını birlikte incele. Seçimini kendi tarihlerine ve ihtiyaçlarına göre yap."], ["Ödemeden önce güncel koşullar", "Seçtiğin oda ve fiyat ödeme öncesinde yeniden doğrulanır. Rezervasyon adımında sunulan kart ve kripto seçeneklerini değerlendirebilirsin."], ["Ulaşabileceğin destek", "Rezervasyon sorularını e-posta ile ilet veya hesabından destek talebi oluştur. Hesap içi taleplerini ve yanıtları aynı yerden takip et."]],
    processLabel: "VoyHaven ile", processTitle: "Konaklama rezervasyonu nasıl yapılır?",
    steps: [["Rotanı keşfet", "Destinasyonunu, tarihlerini ve misafir sayısını seç. Otellere göz at, uçuş seçeneklerini araştır."], ["Sana uygun olanı bul", "Konaklamaları ve oda koşullarını karşılaştır. Seyahatine uygun seçeneği belirle."], ["Konaklamanı tamamla", "Misafir bilgilerini gir, güncel koşulları gözden geçir ve rezervasyon adımına ilerle."]],
    ctaTitle: "VoyHaven ile seyahat", ctaBody: "Yeni yerler, farklı deneyimler ve sana uygun bir konaklama. Yolculuğunu keşfetmeye başla.", supportCta: "Bize ulaş",
    seoTitle: "Hakkımızda · Otel ve uçuş keşfi", seoDescription: "VoyHaven’ı tanı: otel ve uçuş keşfi, oda ve rezervasyon koşullarını karşılaştırma, kart ve kripto ödeme seçenekleri ve ulaşılabilir seyahat desteği.",
  },
  en: {
    eyebrow: "About VoyHaven", title: "The world is waiting.", accent: "Make the journey yours.",
    intro: "VoyHaven brings stays and flights together in one travel platform. Compare places to stay, search for flights and pay by card or with cryptocurrency on eligible bookings.",
    hotelCta: "Explore hotels", flightCta: "Find flights", imageLabel: "Towards new horizons", imageText: "Explore. Choose. Go.", facts: ["Explore in 17 languages", "Card and crypto options", "Support in your account"],
    storyLabel: "Our accommodation network", storyTitle: "2,000,000+ hotels and places to stay worldwide",
    storyBody: "Is breakfast included at that city hotel? How late can you cancel the beach stay? Compare rooms available for your dates, with meal plans, cancellation terms and the total price for your stay in one place.", valuesTitle: "Clarity at every step.",
    values: [["Information you can compare", "Review room types, meal plans, cancellation terms and the stay total together. Choose around your dates and needs."], ["Current terms before payment", "Your selected room and price are checked again before payment. Review the card and crypto options offered at the booking step."], ["Support you can reach", "Send reservation questions by email or create a support request in your account. Track account requests and replies in one place."]],
    processLabel: "With VoyHaven", processTitle: "How to book a stay",
    steps: [["Explore your destination", "Choose your destination, dates and guest count. Browse hotels and research flight options."], ["Find your fit", "Compare places to stay and room conditions. Choose the option that suits your trip."], ["Complete your stay", "Enter guest details, review the current terms and continue to the booking step."]],
    ctaTitle: "Travel with VoyHaven", ctaBody: "New places, fresh experiences and a stay that fits you. Start exploring your journey.", supportCta: "Contact us", seoTitle: "About us · Hotels and flight discovery", seoDescription: "Meet VoyHaven: hotel and flight discovery, clear room and booking comparisons, card and crypto payment options, and travel support you can reach.",
  },
  de: {
    eyebrow: "Über VoyHaven", title: "Die Welt wartet auf dich.", accent: "Mach die Reise zu deiner.", intro: "Auf VoyHaven findest du Unterkünfte und Flüge an einem Ort. Vergleiche Hotels, suche nach Flügen und bezahle bei geeigneten Buchungen mit Karte oder Kryptowährung.",
    hotelCta: "Hotels entdecken", flightCta: "Flüge suchen", imageLabel: "Zu neuen Horizonten", imageText: "Entdecken. Wählen. Losreisen.", facts: ["In 17 Sprachen entdecken", "Karten- und Kryptooptionen", "Support in deinem Konto"],
    storyLabel: "Unser Unterkunftsnetzwerk", storyTitle: "2.000.000+ Hotels und Unterkünfte weltweit", storyBody: "Ist das Frühstück im Stadthotel inbegriffen? Bis wann lässt sich der Strandurlaub kostenlos stornieren? Vergleiche verfügbare Zimmer, Verpflegung, Stornobedingungen und den Gesamtpreis für deine Reisedaten.", valuesTitle: "Klarheit bei jedem Schritt.",
    values: [["Vergleichbare Informationen", "Prüfe Zimmertypen, Verpflegung, Stornierungsbedingungen und den Gesamtpreis gemeinsam. Entscheide nach deinen Reisedaten und Bedürfnissen."], ["Aktuelle Bedingungen vor der Zahlung", "Das gewählte Zimmer und der Preis werden vor der Zahlung erneut geprüft. Sieh dir die bei der Buchung angebotenen Karten- und Kryptooptionen an."], ["Erreichbarer Support", "Sende Buchungsfragen per E-Mail oder erstelle eine Supportanfrage in deinem Konto. Verfolge Anfragen und Antworten an einem Ort."]],
    processLabel: "Mit VoyHaven", processTitle: "So buchst du eine Unterkunft", steps: [["Reiseziel entdecken", "Wähle Reiseziel, Daten und Gästezahl. Entdecke Hotels und recherchiere Flüge."], ["Das Passende finden", "Vergleiche Unterkünfte und Zimmerbedingungen. Wähle die passende Option für deine Reise."], ["Aufenthalt abschließen", "Gib die Gästedaten ein, prüfe die aktuellen Bedingungen und fahre mit der Buchung fort."]],
    ctaTitle: "Reisen mit VoyHaven", ctaBody: "Neue Orte, besondere Erlebnisse und die passende Unterkunft. Entdecke deine nächste Reise.", supportCta: "Kontaktiere uns", seoTitle: "Über uns · Hotels und Flugsuche", seoDescription: "Lerne VoyHaven kennen: Hotels und Flüge entdecken, Zimmer- und Buchungsbedingungen vergleichen, Karten- und Kryptooptionen und erreichbarer Reisesupport.",
  },
  fr: {
    eyebrow: "À propos de VoyHaven", title: "Le monde t’attend.", accent: "Voyage à ta façon.", intro: "VoyHaven réunit hébergements et vols sur une même plateforme. Comparez les hôtels, recherchez un vol et réglez par carte ou en cryptomonnaie pour les réservations éligibles.",
    hotelCta: "Découvrir les hôtels", flightCta: "Rechercher des vols", imageLabel: "Vers de nouveaux horizons", imageText: "Explorer. Choisir. Partir.", facts: ["Découvrir en 17 langues", "Options carte et crypto", "Assistance dans ton compte"],
    storyLabel: "Notre réseau d’hébergements", storyTitle: "Plus de 2 000 000 d’hôtels et d’hébergements dans le monde", storyBody: "Le petit déjeuner est-il compris ? Jusqu’à quand pouvez-vous annuler sans frais ? Pour vos dates, comparez les chambres disponibles, les repas inclus, les conditions d’annulation et le prix total du séjour.", valuesTitle: "De la clarté à chaque étape.",
    values: [["Des informations à comparer", "Consulte ensemble les chambres, repas, conditions d’annulation et prix total du séjour. Choisis selon tes dates et tes besoins."], ["Des conditions actualisées avant le paiement", "La chambre et le prix choisis sont vérifiés à nouveau avant le paiement. Consulte les options carte et crypto proposées lors de la réservation."], ["Une assistance accessible", "Envoie tes questions par e-mail ou crée une demande dans ton compte. Suis tes demandes et les réponses au même endroit."]],
    processLabel: "Avec VoyHaven", processTitle: "Comment réserver un hébergement", steps: [["Explorer ta destination", "Choisis la destination, les dates et le nombre de voyageurs. Découvre les hôtels et recherche des vols."], ["Trouver ce qui te convient", "Compare les hébergements et les conditions des chambres. Choisis l’option adaptée à ton voyage."], ["Finaliser ton séjour", "Renseigne les voyageurs, vérifie les conditions actuelles et passe à la réservation."]],
    ctaTitle: "Voyager avec VoyHaven", ctaBody: "De nouveaux lieux, de nouvelles expériences et un séjour à ton image. Commence à explorer.", supportCta: "Nous contacter", seoTitle: "À propos · Hôtels et recherche de vols", seoDescription: "Découvre VoyHaven : hôtels et vols, comparaison des chambres et des conditions, options de paiement par carte et crypto et assistance voyage accessible.",
  },
  ru: {
    eyebrow: "О VoyHaven", title: "Мир ждёт тебя.", accent: "Выбери своё путешествие.", intro: "VoyHaven объединяет поиск жилья и авиабилетов. Сравнивайте отели, подбирайте рейсы и оплачивайте бронирование картой или криптовалютой, если такой способ доступен.",
    hotelCta: "Найти отели", flightCta: "Искать рейсы", imageLabel: "К новым горизонтам", imageText: "Открывай. Выбирай. Отправляйся.", facts: ["Поиск на 17 языках", "Опции карты и криптовалюты", "Поддержка в аккаунте"],
    storyLabel: "Наша сеть размещения", storyTitle: "Более 2 000 000 отелей и других вариантов размещения по всему миру", storyBody: "Включён ли завтрак? До какого дня можно бесплатно отменить поездку? Сравните доступные на ваши даты номера, питание, условия отмены и полную стоимость проживания.", valuesTitle: "Ясность на каждом этапе.",
    values: [["Информация для сравнения", "Изучай типы номеров, питание, условия отмены и общую стоимость проживания вместе. Выбирай с учётом своих дат и потребностей."], ["Актуальные условия до оплаты", "Выбранный номер и цена повторно проверяются перед оплатой. Изучи предлагаемые на этапе бронирования варианты оплаты картой и криптовалютой."], ["Доступная поддержка", "Отправь вопросы по бронированию по электронной почте или создай обращение в аккаунте. Отслеживай обращения и ответы в одном месте."]],
    processLabel: "С VoyHaven", processTitle: "Как забронировать проживание", steps: [["Открой направление", "Выбери направление, даты и число гостей. Изучи отели и варианты перелёта."], ["Найди свой вариант", "Сравни проживание и условия номеров. Выбери подходящий вариант для поездки."], ["Заверши бронирование проживания", "Введи данные гостей, проверь актуальные условия и перейди к бронированию."]],
    ctaTitle: "Путешествия с VoyHaven", ctaBody: "Новые места, яркие впечатления и подходящее проживание. Начни планировать своё путешествие.", supportCta: "Связаться с нами", seoTitle: "О нас · Отели и поиск рейсов", seoDescription: "Познакомься с VoyHaven: поиск отелей и рейсов, сравнение номеров и условий, оплата картой и криптовалютой и доступная поддержка путешественников.",
  },
  ar: {
    eyebrow: "عن VoyHaven", title: "العالم ينتظرك.", accent: "اختر رحلتك بطريقتك.", intro: "تجمع منصة VoyHaven بين البحث عن أماكن الإقامة والرحلات الجوية. قارن الفنادق وابحث عن رحلة وادفع بالبطاقة أو بالعملات المشفّرة عند توفر هذا الخيار لحجزك.",
    hotelCta: "استكشف الفنادق", flightCta: "ابحث عن رحلات", imageLabel: "نحو آفاق جديدة", imageText: "استكشف. اختر. انطلق.", facts: ["متاح بـ17 لغة", "خيارات البطاقات والعملات الرقمية", "دعم داخل حسابك"],
    storyLabel: "شبكة أماكن الإقامة", storyTitle: "أكثر من ٢٬٠٠٠٬٠٠٠ فندق ومكان إقامة حول العالم", storyBody: "هل يشمل السعر الإفطار؟ وما آخر موعد للإلغاء المجاني؟ قارن بين الغرف المتاحة في تواريخ سفرك واطّلع على الوجبات المشمولة وشروط الإلغاء والسعر الإجمالي للإقامة.", valuesTitle: "وضوح في كل خطوة.",
    values: [["معلومات يمكنك مقارنتها", "راجع نوع الغرفة ونظام الوجبات وشروط الإلغاء وإجمالي الإقامة معًا. اختر وفق تواريخك واحتياجاتك."], ["شروط محدثة قبل الدفع", "تُراجع الغرفة المختارة والسعر مرة أخرى قبل الدفع. اطلع على خيارات البطاقات والعملات الرقمية المقدمة في خطوة الحجز."], ["دعم يمكنك الوصول إليه", "أرسل أسئلة الحجز بالبريد الإلكتروني أو أنشئ طلب دعم في حسابك. تابع الطلبات والردود في مكان واحد."]],
    processLabel: "مع VoyHaven", processTitle: "كيفية حجز إقامتك", steps: [["استكشف وجهتك", "اختر الوجهة والتواريخ وعدد الضيوف. تصفح الفنادق وابحث عن خيارات الرحلات."], ["اعثر على ما يناسبك", "قارن أماكن الإقامة وشروط الغرف. اختر الخيار المناسب لرحلتك."], ["أكمل إقامتك", "أدخل بيانات الضيوف، وراجع الشروط الحالية، وانتقل إلى خطوة الحجز."]],
    ctaTitle: "سافر مع VoyHaven", ctaBody: "أماكن جديدة وتجارب مختلفة وإقامة تناسبك. ابدأ باستكشاف رحلتك.", supportCta: "تواصل معنا", seoTitle: "عنّا · الفنادق والبحث عن الرحلات", seoDescription: "تعرف على VoyHaven: اكتشاف الفنادق والرحلات، ومقارنة الغرف وشروط الحجز، وخيارات الدفع بالبطاقات والعملات الرقمية، ودعم السفر المتاح.",
  },
  es: {
    eyebrow: "Sobre VoyHaven", title: "El mundo te espera.", accent: "Haz tuyo el viaje.", intro: "VoyHaven reúne alojamientos y vuelos en una sola plataforma. Compara hoteles, busca vuelos y paga con tarjeta o criptomonedas en las reservas que admitan estos métodos.",
    hotelCta: "Explorar hoteles", flightCta: "Buscar vuelos", imageLabel: "Hacia nuevos horizontes", imageText: "Explora. Elige. Viaja.", facts: ["Explora en 17 idiomas", "Opciones de tarjeta y cripto", "Soporte en tu cuenta"],
    storyLabel: "Nuestra red de alojamientos", storyTitle: "Más de 2.000.000 de hoteles y alojamientos en todo el mundo", storyBody: "¿Incluye el desayuno? ¿Hasta cuándo puedes cancelar sin coste? Compara las habitaciones disponibles para tus fechas, las comidas incluidas, las condiciones de cancelación y el precio total de la estancia.", valuesTitle: "Claridad en cada paso.",
    values: [["Información que puedes comparar", "Consulta tipos de habitación, comidas, condiciones de cancelación y precio total juntos. Elige según tus fechas y necesidades."], ["Condiciones actuales antes del pago", "La habitación y el precio seleccionados se comprueban de nuevo antes del pago. Revisa las opciones de tarjeta y cripto ofrecidas al reservar."], ["Soporte a tu alcance", "Envía preguntas por correo o crea una solicitud de soporte en tu cuenta. Sigue las solicitudes y respuestas en un mismo lugar."]],
    processLabel: "Con VoyHaven", processTitle: "Cómo reservar alojamiento", steps: [["Explora tu destino", "Elige destino, fechas y número de viajeros. Consulta hoteles e investiga vuelos."], ["Encuentra lo que encaja contigo", "Compara alojamientos y condiciones de habitaciones. Elige la opción adecuada para tu viaje."], ["Completa tu estancia", "Introduce los datos de los huéspedes, revisa las condiciones actuales y continúa con la reserva."]],
    ctaTitle: "Viaja con VoyHaven", ctaBody: "Nuevos lugares, experiencias diferentes y una estancia a tu medida. Empieza a explorar tu viaje.", supportCta: "Contacta con nosotros", seoTitle: "Sobre nosotros · Hoteles y vuelos", seoDescription: "Conoce VoyHaven: hoteles y vuelos, comparación de habitaciones y condiciones, opciones de pago con tarjeta y cripto y soporte de viaje accesible.",
  },
  pt: {
    eyebrow: "Sobre a VoyHaven", title: "O mundo espera por ti.", accent: "Faz a viagem à tua medida.", intro: "A VoyHaven reúne hospedagens e voos em uma só plataforma. Compare hotéis, pesquise voos e pague com cartão ou criptomoedas nas reservas que aceitam essas formas de pagamento.",
    hotelCta: "Explorar hotéis", flightCta: "Pesquisar voos", imageLabel: "Rumo a novos horizontes", imageText: "Explora. Escolhe. Viaja.", facts: ["Explora em 17 idiomas", "Opções de cartão e cripto", "Apoio na tua conta"],
    storyLabel: "Nossa rede de hospedagem", storyTitle: "Mais de 2.000.000 de hotéis e hospedagens no mundo", storyBody: "O café da manhã está incluído? Até quando é possível cancelar sem custo? Compare os quartos disponíveis para suas datas, as refeições incluídas, as condições de cancelamento e o preço total da estadia.", valuesTitle: "Clareza em cada passo.",
    values: [["Informação para comparar", "Consulta tipos de quarto, refeições, condições de cancelamento e preço total em conjunto. Escolhe de acordo com as tuas datas e necessidades."], ["Condições atuais antes do pagamento", "O quarto e o preço escolhidos são verificados novamente antes do pagamento. Consulta as opções de cartão e cripto oferecidas na reserva."], ["Apoio acessível", "Envia perguntas por e-mail ou cria um pedido de apoio na tua conta. Acompanha os pedidos e respostas no mesmo lugar."]],
    processLabel: "Com a VoyHaven", processTitle: "Como reservar sua hospedagem", steps: [["Explora o destino", "Escolhe o destino, as datas e o número de hóspedes. Descobre hotéis e pesquisa voos."], ["Encontra a opção certa", "Compara alojamentos e condições dos quartos. Escolhe a opção que combina com a tua viagem."], ["Completa a estadia", "Preenche os dados dos hóspedes, revê as condições atuais e avança para a reserva."]],
    ctaTitle: "Viaje com a VoyHaven", ctaBody: "Novos lugares, experiências diferentes e uma estadia à tua medida. Começa a explorar a tua viagem.", supportCta: "Contacta-nos", seoTitle: "Sobre nós · Hotéis e pesquisa de voos", seoDescription: "Conhece a VoyHaven: hotéis e voos, comparação de quartos e condições, opções de pagamento com cartão e cripto e apoio de viagem acessível.",
  },
  it: {
    eyebrow: "Informazioni su VoyHaven", title: "Il mondo ti aspetta.", accent: "Scegli il tuo viaggio.", intro: "VoyHaven riunisce soggiorni e voli in un’unica piattaforma. Confronta gli alloggi, cerca un volo e paga con carta o criptovalute per le prenotazioni che lo consentono.",
    hotelCta: "Esplora gli hotel", flightCta: "Cerca voli", imageLabel: "Verso nuovi orizzonti", imageText: "Esplora. Scegli. Parti.", facts: ["Esplora in 17 lingue", "Opzioni carta e cripto", "Assistenza nel tuo account"],
    storyLabel: "La nostra rete di strutture", storyTitle: "Oltre 2.000.000 di hotel e strutture ricettive nel mondo", storyBody: "La colazione è inclusa? Fino a quando puoi cancellare gratuitamente? Confronta le camere disponibili per le tue date, i pasti inclusi, le condizioni di cancellazione e il prezzo totale del soggiorno.", valuesTitle: "Chiarezza a ogni passo.",
    values: [["Informazioni da confrontare", "Consulta insieme tipi di camera, pasti, condizioni di cancellazione e prezzo totale del soggiorno. Scegli in base alle tue date ed esigenze."], ["Condizioni aggiornate prima del pagamento", "La camera e il prezzo scelti vengono verificati di nuovo prima del pagamento. Consulta le opzioni carta e cripto offerte durante la prenotazione."], ["Assistenza raggiungibile", "Invia domande via e-mail o crea una richiesta nel tuo account. Segui richieste e risposte nello stesso posto."]],
    processLabel: "Con VoyHaven", processTitle: "Come prenotare un soggiorno", steps: [["Esplora la destinazione", "Scegli destinazione, date e numero di ospiti. Scopri hotel e cerca opzioni di volo."], ["Trova ciò che fa per te", "Confronta alloggi e condizioni delle camere. Scegli l’opzione adatta al tuo viaggio."], ["Completa il soggiorno", "Inserisci i dati degli ospiti, verifica le condizioni attuali e prosegui con la prenotazione."]],
    ctaTitle: "Viaggia con VoyHaven", ctaBody: "Nuovi luoghi, esperienze diverse e un soggiorno su misura. Inizia a esplorare il tuo viaggio.", supportCta: "Contattaci", seoTitle: "Chi siamo · Hotel e ricerca voli", seoDescription: "Scopri VoyHaven: hotel e voli, confronto di camere e condizioni, opzioni di pagamento con carta e cripto e assistenza di viaggio accessibile.",
  },
  zh: {
    eyebrow: "关于 VoyHaven", title: "世界在等你。", accent: "选择属于你的旅程。", intro: "VoyHaven 将住宿与航班搜索汇集在同一个旅行平台。你可以比较酒店、搜索航班，并在符合条件的预订中使用银行卡或加密货币付款。",
    hotelCta: "探索酒店", flightCta: "搜索航班", imageLabel: "走向新的远方", imageText: "探索。选择。出发。", facts: ["支持 17 种语言", "银行卡与加密货币选项", "账户内支持"],
    storyLabel: "我们的住宿网络", storyTitle: "全球超过 200 万家酒店及其他住宿设施", storyBody: "房价包含早餐吗？最晚什么时候可以免费取消？选择出行日期后，即可比较可订房型、餐食安排、取消条款和整个住宿期间的总价。", valuesTitle: "每一步都更清晰。",
    values: [["可比较的信息", "一起查看房型、餐食计划、取消条件和住宿总价，根据日期与需求作出选择。"], ["付款前确认最新条件", "所选客房和价格会在付款前再次确认。查看预订步骤中提供的银行卡与加密货币支付选项。"], ["触手可及的支持", "通过电子邮件发送预订问题，或在账户中提交支持请求，在同一处跟踪请求和回复。"]],
    processLabel: "使用 VoyHaven", processTitle: "如何预订住宿", steps: [["探索目的地", "选择目的地、日期和旅客人数，浏览酒店并搜索航班选项。"], ["找到适合的选择", "比较住宿和客房条件，选择适合行程的选项。"], ["完成住宿预订", "填写旅客信息，查看最新条件，继续完成预订步骤。"]],
    ctaTitle: "与 VoyHaven 一起旅行", ctaBody: "新的地方，不同的体验，以及适合你的住宿。开始探索你的旅程。", supportCta: "联系我们", seoTitle: "关于我们 · 酒店与航班探索", seoDescription: "了解 VoyHaven：酒店与航班探索、清晰的房型和预订条件比较、银行卡与加密货币支付选项，以及便捷的旅行支持。",
  },
};

export default aboutTranslations;

Object.assign(aboutTranslations, additionalTranslations("aboutTranslations.js", "default"));

for (const copy of Object.values(aboutTranslations)) copy.facts[0] = copy.facts[0].replace(/\d+/, String(supportedLanguages.length));

for (const [lang, copy] of Object.entries(aboutTranslations)) {
  const b = bookingCopy[lang];
  copy.intro = b.about;
  copy.seoTitle = copy.eyebrow + ' · ' + b.title;
  copy.seoDescription = b.about;
  copy.storyBody = b.example;
  copy.values[0] = [b.before, b.book];
  copy.steps[1] = [copy.steps[1][0], b.rooms];
}
