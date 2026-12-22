import { useLanguage } from "../i18n/LanguageContext";
import { Sparkles, Search, X, LoaderCircle } from "lucide-react";
import "./SmartStaySearch.css";

const copy = {
  en: ["AI search", "Quiet hotel near the beach with a pool", "All results", "No matches. Showing original results.", "AI search unavailable. Showing original results."],
  tr: ["Yapay zekâ ile ara", "Sahile yakın, havuzlu, sakin bir otel", "Tüm sonuçlar", "Eşleşme yok. İlk sonuçlar gösteriliyor.", "Akıllı arama yapılamadı. İlk sonuçlar gösteriliyor."],
  de: ["KI-Suche", "Ruhiges Hotel mit Pool am Strand", "Alle Ergebnisse", "Keine Treffer. Ursprüngliche Ergebnisse.", "KI nicht verfügbar. Ursprüngliche Ergebnisse."],
  fr: ["Recherche IA", "Hôtel calme avec piscine près de la plage", "Tous les résultats", "Aucun résultat. Liste initiale affichée.", "IA indisponible. Liste initiale affichée."],
  ru: ["Поиск с ИИ", "Тихий отель с бассейном у пляжа", "Все результаты", "Совпадений нет. Показан исходный список.", "ИИ недоступен. Показан исходный список."],
  es: ["Buscar con IA", "Hotel tranquilo con piscina cerca de la playa", "Todos los resultados", "Sin coincidencias. Lista original.", "IA no disponible. Lista original."],
  ar: ["بحث ذكي", "فندق هادئ مع مسبح قرب الشاطئ", "كل النتائج", "لا توجد مطابقات. نعرض النتائج الأصلية.", "البحث الذكي غير متاح. نعرض النتائج الأصلية."],
  pt: ["Busca com IA", "Hotel tranquilo com piscina perto da praia", "Todos os resultados", "Sem correspondências. Lista original.", "IA indisponível. Lista original."],
  it: ["Cerca con IA", "Hotel tranquillo con piscina vicino alla spiaggia", "Tutti i risultati", "Nessuna corrispondenza. Elenco iniziale.", "IA non disponibile. Elenco iniziale."],
  zh: ["AI 搜索", "靠近海滩、有泳池的安静酒店", "全部结果", "无匹配，显示原始结果。", "AI 暂不可用，显示原始结果。"],
  nl: ["Zoeken met AI", "Rustig hotel met zwembad bij het strand", "Alle resultaten", "Geen match. Originele resultaten.", "AI niet beschikbaar. Originele resultaten."],
  nb: ["KI-søk", "Rolig hotell med basseng ved stranden", "Alle resultater", "Ingen treff. Viser opprinnelige resultater.", "KI utilgjengelig. Viser opprinnelige resultater."],
  sv: ["AI-sökning", "Lugnt hotell med pool nära stranden", "Alla resultat", "Inga träffar. Visar ursprungliga resultat.", "AI ej tillgänglig. Visar ursprungliga resultat."],
  da: ["AI-søgning", "Roligt hotel med pool tæt på stranden", "Alle resultater", "Ingen match. Viser oprindelige resultater.", "AI er utilgængelig. Viser oprindelige resultater."],
  fi: ["Tekoälyhaku", "Rauhallinen hotelli lähellä rantaa, uima-allas", "Kaikki tulokset", "Ei osumia. Alkuperäiset tulokset näkyvissä.", "Tekoälyhaku ei käytössä. Alkuperäiset tulokset näkyvissä."],
  ja: ["AI検索", "ビーチに近いプール付きの静かなホテル", "すべての結果", "該当なし。元の結果を表示中です。", "AI検索を利用できません。元の結果を表示中です。"],
  ko: ["AI 검색", "해변 근처 수영장이 있는 조용한 호텔", "전체 결과", "일치 항목이 없어 기존 결과를 표시합니다.", "AI 검색을 사용할 수 없어 기존 결과를 표시합니다."],
  pl: ["Szukaj z AI", "Spokojny hotel z basenem przy plaży", "Wszystkie wyniki", "Brak dopasowań. Pierwotne wyniki.", "AI niedostępna. Pierwotne wyniki."],
};

const destinationPrompt = {
  en: "Enter your destination",
  tr: "Gitmek istediğin yeri yaz",
  de: "Reiseziel eingeben",
  fr: "Saisissez votre destination",
  ru: "Введите направление",
  es: "Introduce tu destino",
  ar: "أدخل وجهتك",
  pt: "Digite seu destino",
  it: "Inserisci la destinazione",
  zh: "输入目的地",
  nl: "Vul je bestemming in",
  nb: "Skriv inn reisemålet ditt",
  sv: "Ange ditt resmål",
  da: "Indtast dit rejsemål",
  fi: "Kirjoita matkakohde",
  ja: "目的地を入力",
  ko: "여행지를 입력하세요",
  pl: "Wpisz cel podróży",
};

const limitMessage = {
  en: "Shorten your search to {n} characters or fewer.",
  tr: "Arama metnini en fazla {n} karakter olacak şekilde kısalt.",
  de: "Kürze die Suche auf höchstens {n} Zeichen.",
  fr: "Limitez votre recherche à {n} caractères.",
  ru: "Сократите запрос до {n} символов.",
  es: "Acorta la búsqueda a un máximo de {n} caracteres.",
  ar: "اختصر البحث إلى {n} حرفًا كحد أقصى.",
  pt: "Reduza a busca para até {n} caracteres.",
  it: "Riduci la ricerca a un massimo di {n} caratteri.",
  zh: "请将搜索内容缩短至 {n} 个字符以内。",
  nl: "Kort je zoekopdracht in tot maximaal {n} tekens.",
  nb: "Forkort søket til maks {n} tegn.",
  sv: "Korta sökningen till högst {n} tecken.",
  da: "Forkort søgningen til højst {n} tegn.",
  fi: "Lyhennä haku enintään {n} merkkiin.",
  ja: "検索内容を{n}文字以内に短くしてください。",
  ko: "검색어를 {n}자 이내로 줄여 주세요.",
  pl: "Skróć wyszukiwanie do {n} znaków.",
};

export function HeroPreference({ language, value, onChange, disabled, busy, maxLength = 180 }) {
  const tooLong = value.trim().length > maxLength;
  const [label] = copy[language] || copy.en;
  return (
    <div className="heroPreference">
      <label htmlFor="heroPreference"><Sparkles size={16} aria-hidden="true" />{label}</label>
      <input id="heroPreference" type="search" autoComplete="off" maxLength={maxLength}
        aria-invalid={tooLong} aria-describedby={tooLong ? "heroPreferenceLimit" : undefined}
        placeholder={destinationPrompt[language] || destinationPrompt.en}
        value={value} onChange={event => onChange(event.target.value)} disabled={disabled} />
      <button type="button" aria-label={label} disabled={disabled}
        onClick={event => {
          if (!value.trim()) {
            event.preventDefault();
            document.getElementById("heroPreference")?.focus();
          } else event.currentTarget.form.requestSubmit();
        }}>
        {busy ? <LoaderCircle className="travelSpin" size={17} /> : <Search size={17} />} AI
      </button>
      {tooLong && (
        <p id="heroPreferenceLimit" role="alert" className="travelSearchMessage travelSearchMessage--error" style={{ gridColumn: "1 / -1" }}>
          {(limitMessage[language] || limitMessage.en).replace("{n}", maxLength)}
        </p>
      )}
    </div>
  );
}

export default function SmartStaySearch({ language, state, disabled, onSearch, onClear }) {
  const { t } = useLanguage();
  const [label, example, reset] = copy[language] || copy.en;
  return (
    <form className="smartStay" aria-label={label} aria-busy={!!state?.pending}
      onSubmit={event => {
        event.preventDefault();
        const query = event.currentTarget.elements.preference.value.trim();
        if (query && !disabled && !state?.pending) onSearch(query);
      }}>
      <label htmlFor="stayPreference"><Sparkles size={17} aria-hidden="true" />{label}</label>
      <div>
        <input id="stayPreference" name="preference" autoComplete="off" maxLength={180}
          defaultValue={state?.query || ""} required placeholder={example} readOnly={!!state?.hotels} disabled={disabled || state?.pending} />
        {state?.hotels
          ? <button type="button" aria-label={reset} title={reset} onClick={event => {
              event.currentTarget.form.elements.preference.value = "";
              onClear();
            }}><X size={18} aria-hidden="true" /></button>
          : <button type="submit" aria-label={label} disabled={disabled || state?.pending}>
              {state?.pending ? <LoaderCircle className="travelSpin" size={18} /> : <Search size={18} />}
            </button>}
        {state?.error && <button type="button" aria-label={reset} title={reset} onClick={event => {
          event.currentTarget.form.elements.preference.value = "";
          onClear();
        }}><X size={18} aria-hidden="true" /></button>}
      </div>
      {state?.error && <span role="status">{t(state.error === "empty" ? "stayDiscovery.empty" : "travelPage.runtime.serviceUnavailable")}</span>}
    </form>
  );
}
