import { Sparkles, Search, X, LoaderCircle } from "lucide-react";
import "./SmartStaySearch.css";

const copy = {
  en: ["AI search", "Quiet hotel near the beach with a pool", "All results", "No matches.", "AI search unavailable."],
  tr: ["Yapay zekâ ile ara", "Sahile yakın, havuzlu, sakin bir otel", "Tüm sonuçlar", "Eşleşme yok.", "Akıllı arama yapılamadı."],
  de: ["KI-Suche", "Ruhiges Hotel mit Pool am Strand", "Alle Ergebnisse", "Keine Treffer.", "KI nicht verfügbar."],
  fr: ["Recherche IA", "Hôtel calme avec piscine près de la plage", "Tous les résultats", "Aucun résultat.", "IA indisponible."],
  ru: ["Поиск с ИИ", "Тихий отель с бассейном у пляжа", "Все результаты", "Совпадений нет.", "ИИ недоступен."],
  es: ["Buscar con IA", "Hotel tranquilo con piscina cerca de la playa", "Todos los resultados", "Sin coincidencias.", "IA no disponible."],
  ar: ["بحث ذكي", "فندق هادئ مع مسبح قرب الشاطئ", "كل النتائج", "لا توجد مطابقات.", "البحث الذكي غير متاح."],
  pt: ["Busca com IA", "Hotel tranquilo com piscina perto da praia", "Todos os resultados", "Sem correspondências.", "IA indisponível."],
  it: ["Cerca con IA", "Hotel tranquillo con piscina vicino alla spiaggia", "Tutti i risultati", "Nessuna corrispondenza.", "IA non disponibile."],
  zh: ["AI 搜索", "靠近海滩、有泳池的安静酒店", "全部结果", "无匹配。", "AI 暂不可用。"],
  nl: ["Zoeken met AI", "Rustig hotel met zwembad bij het strand", "Alle resultaten", "Geen match.", "AI niet beschikbaar."],
  nb: ["KI-søk", "Rolig hotell med basseng ved stranden", "Alle resultater", "Ingen treff.", "KI utilgjengelig."],
  sv: ["AI-sökning", "Lugnt hotell med pool nära stranden", "Alla resultat", "Inga träffar.", "AI ej tillgänglig."],
  da: ["AI-søgning", "Roligt hotel med pool tæt på stranden", "Alle resultater", "Ingen match.", "AI er utilgængelig."],
  fi: ["Tekoälyhaku", "Rauhallinen hotelli lähellä rantaa, uima-allas", "Kaikki tulokset", "Ei osumia.", "Tekoälyhaku ei käytössä."],
  ja: ["AI検索", "ビーチに近いプール付きの静かなホテル", "すべての結果", "該当なし。", "AI検索を利用できません。"],
  ko: ["AI 검색", "해변 근처 수영장이 있는 조용한 호텔", "전체 결과", "일치하는 항목이 없습니다.", "AI 검색을 사용할 수 없습니다."],
  pl: ["Szukaj z AI", "Spokojny hotel z basenem przy plaży", "Wszystkie wyniki", "Brak dopasowań.", "AI niedostępna."],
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
  const [label, example, reset, empty, failed] = copy[language] || copy.en;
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
      {state?.error && <span role="status">{state.error === "empty" ? empty : failed}</span>}
    </form>
  );
}
