import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import policies from '../i18n/supplementalPolicies.js';
import legal from '../i18n/legalTranslations.js';
import { guides } from '../../shared/crypto-guide.js';
import { comparison, sources } from '../../shared/comparison.js';
import { tronGuide, tronSources } from '../../shared/tron-guide.js';
import { journal, labels, topics, antalyaStories } from '../../shared/journal.js';
import { dubaiPath, antalyaPath, tronPath, tronCover, comparisonPath, comparisonCover, cryptoPath, cryptoCover, articlePath, cover, published, stories } from '../../shared/blog.js';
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

function CryptoGuide({ language, g }) {
  const payment = policies[language]['payment-information'];
  const link = path => informationPath(path, language);
  const networks = [
    ['USDT','BNB Smart Chain (BSC) · Ethereum · TRON (TRC20) · Solana (SPL)'],
    ['USDC','BNB Smart Chain (BSC) · Ethereum · Solana (SPL)'],
    ['BTC','Bitcoin · QR / TxID'],['SOL','Solana · QR / TxID'],['TRX','TRON · QR / TxID'],
    ['BNB','BNB Smart Chain (BSC)'],['ETH','Ethereum']
  ];
  return <section>
    <h2>1. {g.choose}</h2>
    <p>{g.room}</p>
    <h2>2. {payment.sections[1][0]}</h2>
    <p>{payment.sections[1][1]}</p>
    <h2>3. {g.network}</h2>
    <table className="vhNetworks" aria-label={g.network} dir="ltr">
      <tbody>{networks.map(([asset, chain]) => <tr key={asset}><th scope="row">{asset}</th><td>{chain}</td></tr>)}</tbody>
    </table>
    <p>{g.match}</p><p>{g.send}</p><p>{g.direct}</p>
    <h2>4. {g.paid}</h2>
    <p>{g.status}</p>
    <img loading="lazy" src="/images/lobby.webp" width="1440" height="810" alt={g.desk} />
    <h2>{g.cancel}</h2>
    <p>{g.refund}</p>
    <nav className="vhReferences">
      <Link to={link('/payment-information')}>{payment.title}</Link>
      <Link to={link('/refund')}>{legal[language].refund.title}</Link>
      <Link to={link('/support')}>{legal[language].helpTitle || payment.sections[2][0]}</Link>
    </nav>
    <Link className="vhRead" to={link('/hotels')}>{stories[language].search}</Link>
  </section>;
}

function StoryCard({ to, story, date, read, src }) {
  return <Link className="vhFeature" to={to}>
    <img src={src} width="1440" height="810" alt={story.alt} />
    <div>{date}<h2>{story.title}</h2><p>{story.intro}</p><span className="vhRead">{read}</span></div>
  </Link>;
}

function References({ group, name }) {
  return <span className="vhCitations" dir="ltr">{sources[group].map((url,i)=>
    <a key={url} href={url} title={url} aria-label={name+' · '+(i+1)}>[{i+1}]</a>
  )}</span>;
}

function Compare({ language, date }) {
  const c = comparison[language];
  const t = stories[language];
  const link = path=>informationPath(path,language);
  return <article>
    <Link className="vhKicker" to={link('/blog')}>VoyHaven / {t.journal}</Link>
    <h1>{c.title}</h1>
    {date}
    <p className="vhLead">{c.intro}</p>
    <img src={comparisonCover} width="1440" height="810" alt={c.alt} />
    <section className="vhCompare">
      <h2>VoyHaven</h2>
      <p>{c.voy}</p>
      <Link className="vhGuideLink" to={link(cryptoPath)}>{guides[language].title}</Link>
      {Object.entries({travala:'Travala',air:'Alternative Airlines',destinia:'Destinia'}).map(([group,name])=>
        <div key={group}>
          <h2>{name}</h2>
          <p>{c[group]} <References group={group} name={name} /></p>
        </div>
      )}
      <img src="/images/island.webp" loading="lazy" width="1440" height="810" alt={c.beach} />
      <h2>{c.question}</h2>
      <p>{c.example}</p>
      <aside>{c.note} <References group="cheap" name="CheapAir" /></aside>
      <Link className="vhRead" to={link('/hotels')}>{t.search}</Link>
    </section>
  </article>;
}

function TronArticle({ language, date }) {
  const post = tronGuide[language];
  const g = guides[language];
  const t = stories[language];
  const link = path => informationPath(path, language);
  return <article>
    <Link className="vhKicker" to={link('/blog')}>VoyHaven / {t.journal}</Link>
    <h1>{post.title}</h1>
    {date}
    <p className="vhLead">{post.intro}</p>
    <img src={tronCover} width="1440" height="810" alt={post.alt} />
    <section className="vhCompare">
      <h2>{g.network}</h2>
      <p>{post.select}</p>
      <h2>{post.question}</h2>
      <aside>{post.example}</aside>
      <h2>TRON · TxID</h2>
      <p>{post.tx}</p>
      <img loading="lazy" src="/images/bosphorus-room.webp" width="1440" height="810" alt={post.room} />
      <h2>{g.paid}</h2>
      <p>{g.status}</p>
      <h2>{g.cancel}</h2>
      <p>{g.refund}</p>
      <nav className="vhReferences">
        <Link to={link('/payment-information')}>{policies[language]['payment-information'].title}</Link>
        <Link to={link('/refund')}>{legal[language].refund.title}</Link>
        <a href={tronSources[0]}>Tether · USD₮</a>
        <a href={tronSources[1]}>TRON · Energy &amp; Bandwidth</a>
        <Link to={link(cryptoPath)}>{g.title}</Link>
      </nav>
      <Link className="vhRead" to={link('/hotels')}>{t.search}</Link>
    </section>
  </article>;
}

function AntalyaArticle({ language, date }) {
  const t = stories[language];
  const a = antalyaStories[language];
  return <article>
    <Link className="vhKicker" to={informationPath('/blog', language)}>VoyHaven / {t.journal}</Link>
    <h1>{a.title}</h1>
    {date}
    <p className="vhLead">{a.intro}</p>
    <img src={journal[antalyaPath].image} width="1440" height="810" alt={a.alt} />
    <section>
      <h2><a href={'/'+language+'/travel/hotels/lp22e91'}>Rixos Downtown Antalya</a></h2>
      <p>{a.rixos}</p>
      <h2><a href={'/'+language+'/travel/hotels/lp4f7bd'}>Sealife Family Resort Hotel</a></h2>
      <p>{a.sealife}</p>
      <img src="/images/antalya-family.webp" loading="lazy" width="1440" height="810" alt={a.walk} />
      <h2><a href={'/'+language+'/travel/hotels/lp55de7'}>Megasaray Westbeach Antalya</a></h2>
      <p>{a.mega}</p>
      <p>{a.check}</p>
      <a className="vhRead" href={'/'+language+'/hotels/antalya'}>Antalya · {t.search}</a>
    </section>
  </article>;
}

function DubaiArticle({ language, date }) {
  const t = stories[language];
  const post = journal[dubaiPath];
  const d = post.copy[language];
  const search = new URLSearchParams({lang:language, cityName:'Dubai', countryCode:'AE'});
  return <article>
    <Link className="vhKicker" to={informationPath('/blog', language)}>VoyHaven / {t.journal}</Link>
    <h1>{d.title}</h1>
    {date}
    <p className="vhLead">{d.intro}</p>
    <img src={post.image} width="1440" height="810" alt={d.alt} />
    <small>{d.caption}</small>
    <section>
      <h2>Dubai Marina</h2><p>{d.marina}</p>
      <h2>Jumeirah Beach Residence (JBR)</h2><p>{d.jbr}</p>
      <h2>Palm Jumeirah</h2><p>{d.palm}</p>
      <img src="/images/dubai-resort.webp" loading="lazy" width="1440" height="810" alt={d.family} />
      <h2>Downtown Dubai</h2><p>{d.downtown}</p>
      <h2>{d.when}</h2><p>{d.season}</p>
      <img src="/images/dubai-dinner.webp" loading="lazy" width="1440" height="810" alt={d.desert} />
      <h2>{d.budget}</h2><p>{d.cost}</p>
      <p dir="ltr"><strong>3 × (450 + 150 + 80) + 300 = 2 340 AED</strong></p>
      <Link className="vhRead" to={'/hotels?' + search.toString()}>Dubai · {t.search}</Link>
      <p><a href="https://www.visitdubai.com/en/explore-dubai/dubai-neighbourhoods">Visit Dubai</a></p>
    </section>
  </article>;
}

export default function Blog({ dubai = false, antalya = false, tron = false, compare = false, article = false, cryptoGuide = false }) {
  const { language } = useLanguage();
  const t = stories[language];
  const g = guides[language];
  const photo = <img src={cover} width="1440" height="810" alt={t.alt} />;
  const [topic,setTopic] = useState('all');
  const category = journal[dubai ? dubaiPath : antalya ? antalyaPath : article ? articlePath : tron ? tronPath : compare ? comparisonPath : cryptoPath].category;
  const meta = key => <div className="vhMeta"><span>{labels[language][key]}</span><time dateTime={published}>{new Date(published).toLocaleDateString(language, {dateStyle:'long',timeZone:'UTC'})}</time></div>;
  const date = meta(category);
  return <main className="vhJournal" lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'}>
    {dubai ? <DubaiArticle language={language} date={date} /> : antalya ? <AntalyaArticle language={language} date={date} /> : tron ? <TronArticle language={language} date={date} /> : compare ? <Compare language={language} date={date} /> : cryptoGuide ? <article>
      <Link className="vhKicker" to={informationPath('/blog',language)}>VoyHaven / {t.journal}</Link>
      <h1>{g.title}</h1>
      {date}
      <p className="vhLead">{g.intro}</p>
      <img src={cryptoCover} width="1440" height="810" alt={g.alt} />
      <CryptoGuide language={language} g={g} />
    </article> : article ? <article>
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
      <div className="vhTopics" role="group" aria-label={t.journal}>
        {topics.map(key => <button type="button" key={key} aria-pressed={topic===key}
          onClick={() => setTopic(key)}>{labels[language][key]}</button>)}
      </div>
      <div className="vhGrid" aria-live="polite">
        {Object.entries(journal).filter(([,entry]) => topic==='all' || entry.category===topic)
          .map(([path,entry]) => <StoryCard key={path} to={informationPath(path,language)}
            story={entry.copy[language]} date={meta(entry.category)} read={t.read} src={entry.image} />)}
      </div>
    </>}
  </main>;
}
