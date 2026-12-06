import { additionalTranslations } from "./extended/index.js";
const keys = ['reviews','loadReviews','moreReviews','loading','error','noReviews','pros','cons','guest','information','showInformation','roomDetails','size','capacity','beds','single','double','twin','queen','king','sofa','source','noInformation'];
const copy = {
 tr:['Misafir yorumları','Yorumları göster','Daha fazla yorum','Yükleniyor…','Bilgiler yüklenemedi. Tekrar dene.','Bu otel için yorum bulunamadı.','Beğenilenler','Geliştirilebilecekler','Misafir','Önemli otel bilgileri','Bilgileri göster','Oda fotoğrafları ve özellikleri','Oda büyüklüğü','En fazla misafir','Yataklar','Tek kişilik yatak','Çift kişilik yatak','Tek kişilik yatak','Queen yatak','King yatak','Çekyat','Yorumlar konaklama sağlayıcısından alınır.','Ek bilgi bulunamadı.'],
 en:['Guest reviews','Show reviews','More reviews','Loading…','Information could not be loaded. Try again.','No reviews were found for this hotel.','Liked','Could be improved','Guest','Important hotel information','Show information','Room photos and features','Room size','Maximum guests','Beds','Single bed','Double bed','Twin bed','Queen bed','King bed','Sofa bed','Reviews are supplied by the accommodation provider.','No additional information was found.'],
 ru:['Отзывы гостей','Показать отзывы','Ещё отзывы','Загрузка…','Не удалось загрузить данные. Попробуйте снова.','Отзывы об этом отеле не найдены.','Понравилось','Можно улучшить','Гость','Важная информация об отеле','Показать информацию','Фото и особенности номера','Площадь номера','Максимум гостей','Кровати','Односпальная кровать','Двуспальная кровать','Односпальная кровать','Кровать queen-size','Кровать king-size','Диван-кровать','Отзывы предоставлены поставщиком услуг проживания.','Дополнительная информация не найдена.'],
 ar:['تقييمات الضيوف','عرض التقييمات','المزيد من التقييمات','جارٍ التحميل…','تعذر تحميل المعلومات. حاول مجدداً.','لم يتم العثور على تقييمات لهذا الفندق.','ما أعجب الضيوف','ما يمكن تحسينه','ضيف','معلومات مهمة عن الفندق','عرض المعلومات','صور الغرفة ومزاياها','مساحة الغرفة','أقصى عدد للضيوف','الأسرّة','سرير فردي','سرير مزدوج','سرير فردي','سرير كوين','سرير كينغ','أريكة سرير','التقييمات مقدمة من مزود الإقامة.','لم يتم العثور على معلومات إضافية.'],
 zh:['住客评价','查看评价','更多评价','加载中…','无法加载信息，请重试。','未找到该酒店的评价。','喜欢的方面','可改进的方面','住客','酒店重要信息','查看信息','房间照片与设施','房间面积','最多住客人数','床型','单人床','双人床','单人床','大号床','特大号床','沙发床','评价由住宿供应商提供。','未找到其他信息。'],
 es:['Opiniones de huéspedes','Mostrar opiniones','Más opiniones','Cargando…','No se pudo cargar la información. Inténtalo de nuevo.','No se encontraron opiniones para este hotel.','Lo que gustó','Lo que podría mejorar','Huésped','Información importante del hotel','Mostrar información','Fotos y características de la habitación','Tamaño de la habitación','Huéspedes máximos','Camas','Cama individual','Cama doble','Cama individual','Cama queen','Cama king','Sofá cama','Opiniones facilitadas por el proveedor de alojamiento.','No se encontró información adicional.'],
 pt:['Avaliações dos hóspedes','Mostrar avaliações','Mais avaliações','Carregando…','Não foi possível carregar as informações. Tente novamente.','Nenhuma avaliação encontrada para este hotel.','Pontos positivos','O que pode melhorar','Hóspede','Informações importantes do hotel','Mostrar informações','Fotos e características do quarto','Tamanho do quarto','Máximo de hóspedes','Camas','Cama de solteiro','Cama de casal','Cama de solteiro','Cama queen','Cama king','Sofá-cama','Avaliações fornecidas pelo provedor de hospedagem.','Nenhuma informação adicional encontrada.'],
 fr:['Avis des voyageurs','Afficher les avis','Plus d’avis','Chargement…','Impossible de charger les informations. Réessayez.','Aucun avis trouvé pour cet hôtel.','Points appréciés','Points à améliorer','Voyageur','Informations importantes sur l’hôtel','Afficher les informations','Photos et équipements de la chambre','Superficie de la chambre','Nombre maximal de voyageurs','Lits','Lit simple','Lit double','Lit simple','Lit queen-size','Lit king-size','Canapé-lit','Avis fournis par le prestataire d’hébergement.','Aucune information supplémentaire trouvée.'],
 de:['Gästebewertungen','Bewertungen anzeigen','Weitere Bewertungen','Wird geladen…','Informationen konnten nicht geladen werden. Versuche es erneut.','Keine Bewertungen für dieses Hotel gefunden.','Positiv','Verbesserungswürdig','Gast','Wichtige Hotelinformationen','Informationen anzeigen','Zimmerfotos und Ausstattung','Zimmergröße','Maximale Gästezahl','Betten','Einzelbett','Doppelbett','Einzelbett','Queensize-Bett','Kingsize-Bett','Schlafsofa','Bewertungen werden vom Unterkunftsanbieter bereitgestellt.','Keine weiteren Informationen gefunden.'],
 it:['Recensioni degli ospiti','Mostra recensioni','Altre recensioni','Caricamento…','Impossibile caricare le informazioni. Riprova.','Nessuna recensione trovata per questo hotel.','Aspetti apprezzati','Aspetti da migliorare','Ospite','Informazioni importanti sull’hotel','Mostra informazioni','Foto e caratteristiche della camera','Dimensioni della camera','Ospiti massimi','Letti','Letto singolo','Letto matrimoniale','Letto singolo','Letto queen','Letto king','Divano letto','Recensioni fornite dal fornitore dell’alloggio.','Nessuna informazione aggiuntiva trovata.'],
};
const localizedTranslations = Object.fromEntries(Object.entries(copy).map(([lang,values])=>[lang,Object.fromEntries(keys.map((key,i)=>[key,values[i]]))]));
export default localizedTranslations;

Object.assign(localizedTranslations, additionalTranslations("hotelContentTranslations.js", "default"));

const translationLabels = {
  en: "AI translation", tr: "Yapay zekâ çevirisi", de: "KI-Übersetzung", fr: "Traduction par IA",
  es: "Traducción por IA", it: "Traduzione IA", pt: "Tradução por IA", ru: "Перевод ИИ",
  ar: "ترجمة بالذكاء الاصطناعي", zh: "AI 翻译", ja: "AI 翻訳", ko: "AI 번역",
  da: "AI-oversættelse", sv: "AI-översättning", nb: "KI-oversettelse", fi: "Tekoälykäännös",
  nl: "AI-vertaling", pl: "Tłumaczenie AI",
};
for (const [language, translation] of Object.entries(translationLabels)) {
  localizedTranslations[language].translation = translation;
}

const policyLabels = {
  en: ["Minimum check-in age", "Required deposit"], tr: ["Giriş için asgari yaş", "Zorunlu depozito"],
  de: ["Mindestalter beim Check-in", "Erforderliche Kaution"], fr: ["Âge minimum à l’arrivée", "Dépôt de garantie requis"],
  es: ["Edad mínima para registrarse", "Depósito obligatorio"], it: ["Età minima al check-in", "Deposito richiesto"],
  pt: ["Idade mínima para check-in", "Depósito obrigatório"], ru: ["Минимальный возраст для регистрации", "Обязательный залог"],
  ar: ["الحد الأدنى للعمر لتسجيل الوصول", "مبلغ التأمين المطلوب"], zh: ["最低入住年龄", "需付押金"],
  ja: ["チェックイン可能な最低年齢", "必要なデポジット"], ko: ["최소 체크인 연령", "필수 보증금"],
  da: ["Minimumsalder ved indtjekning", "Obligatorisk depositum"], sv: ["Lägsta ålder för incheckning", "Obligatorisk deposition"],
  nb: ["Minstealder for innsjekking", "Obligatorisk depositum"], fi: ["Sisäänkirjautumisen alaikäraja", "Pakollinen vakuusmaksu"],
  nl: ["Minimumleeftijd bij inchecken", "Verplichte borg"], pl: ["Minimalny wiek przy zameldowaniu", "Wymagana kaucja"],
};
for (const [language, [minimumAge, deposit]] of Object.entries(policyLabels)) {
  Object.assign(localizedTranslations[language], { minimumAge, deposit });
}
