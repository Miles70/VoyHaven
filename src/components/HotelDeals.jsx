import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Home, Tags } from "lucide-react";
import { getHotelDetails } from "../services/hotelsApi.js";
import { allDealsLabel, dealLabels, showcaseDeals } from "../services/hotelDeals.js";
import "./HotelDeals.css";

export default function HotelDeals({ hotels, language, detailsUrl, locationText, stayText, expanded, statusText, allUrl, homeUrl }) {
  const deals = showcaseDeals(hotels);
  const track = useRef(null);
  const [active, setActive] = useState(0);
  const [focus, setFocus] = useState(false);
  const start = useRef(null);
  const swiped = useRef(false);
  const [title] = dealLabels(language);
  const soloId = deals.length === 1 ? deals[0].hotelId : null;
  const [gallery, setGallery] = useState(null);

  useEffect(() => {
    if (!soloId) return;
    let active = true;
    // Let the other batches finish first. One discounted property is one card.
    const timer = window.setTimeout(async () => {
      try {
        const payload = await getHotelDetails(soloId);
        const hotel = payload?.data?.hotel || payload?.data || payload?.hotel || payload;
        const images = [hotel?.hotelImages, hotel?.images, hotel?.photos].flat()
          .map(item => typeof item === "string" ? item : item?.urlHd || item?.url)
          .filter(url => /^https:\/\//i.test(url));
        if (active) {
          setGallery({ id: soloId, images: [...new Set(images)].slice(0, 7) });
          setActive(0);
        }
      } catch { /* Keep the confirmed cover photo and price. */ }
    }, 1200);
    return () => { active = false; window.clearTimeout(timer); };
  }, [soloId]);
  const pictures = soloId ? [...new Set([deals[0].main_photo,
    ...(gallery?.id === soloId ? gallery.images : [])])] : [];
  const count = soloId ? pictures.length : deals.length;
  const index = active % Math.max(count, 1);
  useEffect(() => {
    if (count < 2 || focus) return;
    // Reduced motion disables the CSS transition, not the five-second content update.
    const timer = window.setInterval(() => {
      const rect = track.current?.getBoundingClientRect();
      if (!document.hidden && rect && rect.bottom > 0 && rect.top < window.innerHeight) {
        setActive(i => (i + 1) % count);
      }
    }, 5000);
    return () => window.clearInterval(timer);
  }, [count, focus]);

  if (!expanded && !deals.length) return null;
  const date = new Intl.DateTimeFormat(language, { month: "short", day: "numeric", timeZone: "UTC" });
  const first = deals[0];
  const Heading = expanded ? "h1" : "h2";
  const rtl = language === "ar";
  function card(h, position, grid = false) {
    const { promotion, suggestedSellingPrice: price } = h.offer;
    const fmt = new Intl.NumberFormat(language, { style: "currency", currency: price.currency || "USD" });
    return <Link key={h.hotelId} to={detailsUrl(h)} state={{ hotel: h }} className="vhDeal"
      data-position={position} tabIndex={position === 0 ? 0 : -1}
      aria-hidden={position !== 0 || undefined}
      onClick={event => {
        if (!grid && swiped.current && event.detail) event.preventDefault();
      }}>
      <img className="vhDealImage" src={h.main_photo} alt="" loading="lazy" />
      {pictures.length > 1 && <>
        <img className="vhDealImage vhDealFrame" key={pictures[index]}
          src={pictures[index]} alt="" onError={event => { event.currentTarget.hidden = true; }} />
        <small className="vhPhotoCount" dir="ltr">{index + 1} / {count}</small>
      </>}
      <b dir="ltr">−{promotion.percent}%</b>
      <div className="vhDealInfo">
        <span>{locationText(h)}</span>
        <h3>{h.name}</h3>
        <div><del>{fmt.format(promotion.original)}</del><strong>{fmt.format(price.amount)}</strong></div>
      </div>
    </Link>;
  }

  const visible = deals.map((h, i) => {
    const delta = (i - (soloId ? 0 : index) + deals.length) % deals.length;
    const position = delta > deals.length / 2 ? delta - deals.length : delta;
    if (Math.abs(position) > 2) return null;
    return card(h, rtl ? -position : position);
  });

  return (
    <section className={expanded ? "vhDeals vhAllDeals" : "vhDeals"} aria-label={title}>
      <div className="travelContainer">
        <div className="vhDealHead">
          <Heading>{title}</Heading>
          {first && <p>{date.format(new Date(first.showcaseCheckin))} – {date.format(new Date(first.showcaseCheckout))} · {stayText(first)}</p>}
          <Link className="vhDealsLink" to={expanded ? homeUrl : allUrl}>
            {expanded ? <><Home size={17} aria-hidden="true" /> VoyHaven</> : <><Tags size={18} aria-hidden="true" />{allDealsLabel(language)}</>}
          </Link>
          {deals.length > 1 && <div className="vhDealProgress" aria-hidden="true">
            <span dir="ltr">{index + 1} / {count}</span>
            <i><i style={{ width: ((index + 1) / count * 100) + "%" }} /></i>
          </div>}
        </div>
        {!first ? <p role="status">{statusText}</p> :
          <div ref={track} className="vhDealTrack" data-count={deals.length} data-slide={index}
            onFocus={event => setFocus(event.target.matches(":focus-visible"))}
            onBlur={() => setFocus(false)}
            onPointerDown={() => { swiped.current = false; }}
            onTouchStart={event => { start.current = event.touches[0]; }}
            onTouchEnd={event => {
              const touch = event.changedTouches[0];
              if (!start.current || !touch || count < 2) return;
              const dx = touch.clientX - start.current.clientX;
              if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(touch.clientY - start.current.clientY)) return;
              swiped.current = true;
              const step = (dx < 0 ? 1 : -1) * (rtl ? -1 : 1);
              setActive(i => (i + step + count) % count);
            }}>
            {visible}
          </div>}
        {expanded && deals.length > 1 && (
          <div className="vhDealGrid">{deals.map(h => card(h, 0, true))}</div>
        )}
      </div>
    </section>
  );
}
