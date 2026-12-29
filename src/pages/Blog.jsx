import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { articlePath, cover, published, stories } from '../../shared/blog.js';
import { informationPath } from '../../seo/information-locales.js';
import './Blog.css';

function BreakfastCost({ t, language }) {
  const [count, setCount] = useState(6);
  const euro = new Intl.NumberFormat(language, {style:'currency', currency:'EUR', minimumFractionDigits:0, maximumFractionDigits:2});
  const room = 360;
  const included = 432;
  return <div className="vhCost">
    <div><span>{t.room}</span><strong>{euro.format(room)}</strong></div>
    <div><span>{t.included}</span><strong>{euro.format(included)}</strong></div>
    <label>{t.meals} <b>{count}</b>
      <input type="range" min="1" max="6" value={count} onChange={e => setCount(Number(e.target.value))} />
    </label>
    <div><span>{t.per}</span><output dir="ltr">{euro.format(included-room)} ÷ {count} = {euro.format((included-room)/count)}</output></div>
  </div>;
}

export default function Blog({ article = false }) {
  const { language } = useLanguage();
  const t = stories[language];
  const photo = <img src={cover} width="1440" height="810" alt={t.alt} />;
  const date = <time dateTime={published}>{new Date(published).toLocaleDateString(language, {dateStyle:'long',timeZone:'UTC'})}</time>;
  return <main className="vhJournal" lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'}>
    {article ? <article>
      <Link className="vhKicker" to={informationPath('/blog',language)}>VoyHaven / {t.journal}</Link>
      <h1>{t.title}</h1>
      {date}
      <p className="vhLead">{t.intro}</p>
      {photo}
      <section>
        <h2>{t.rates}</h2><p>{t.compare}</p>
        <BreakfastCost language={language} t={t}/>
        <h2>{t.flight}</h2><p>{t.example}</p>
        <h2>{t.check}</h2><p>{t.advice}</p>
        <Link className="vhRead" to={informationPath('/hotels',language)}>{t.search}</Link>
      </section>
    </article> : <>
      <span className="vhKicker">VoyHaven / Blog</span>
      <h1>{t.journal}</h1>
      <Link className="vhFeature" to={informationPath(articlePath,language)}>
        {photo}
        <div>{date}<h2>{t.title}</h2><p>{t.intro}</p><span className="vhRead">{t.read}</span></div>
      </Link>
    </>}
  </main>;
}
