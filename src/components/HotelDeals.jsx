import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, Tags } from "lucide-react";
import { dealLabels, showcaseDeals } from "../services/hotelDeals.js";
import "./HotelDeals.css";

function advance(track, direction) {
  if (!track || track.children.length < 2) return;
  const step = Math.abs(track.children[1].offsetLeft - track.children[0].offsetLeft);
  const max = track.scrollWidth - track.clientWidth;
  const position = Math.abs(track.scrollLeft);
  const next = direction > 0
    ? (position >= max - 2 ? 0 : Math.min(position + step, max))
    : (position <= 2 ? max : Math.max(position - step, 0));
  track.scrollTo({ left: getComputedStyle(track).direction === "rtl" ? -next : next,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}

export default function HotelDeals({ hotels, language, detailsUrl, locationText, stayText }) {
  const deals = showcaseDeals(hotels);
  const track = useRef(null);
  const [paused, setPaused] = useState(() => typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [title, , prev, next, pause, play] = dealLabels(language);
  const moving = deals.length > 1 && !paused && !hover && !focus;
  useEffect(() => {
    if (!moving) return;
    const timer = window.setInterval(() => {
      const rect = track.current?.getBoundingClientRect();
      if (!document.hidden && rect && rect.bottom > 0 && rect.top < window.innerHeight) advance(track.current, 1);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [moving, deals.length]);

  if (!deals.length) return null;
  const money = new Intl.NumberFormat(language, { style: "currency", currency: "USD" });
  const date = new Intl.DateTimeFormat(language, { month: "short", day: "numeric", timeZone: "UTC" });
  const first = deals[0];
  return (
    <section className="vhDeals" aria-label={title}>
      <div className="travelContainer">
        <div className="vhDealHead">
          <div>
            <h2><Tags aria-hidden="true" size={24} />{title}</h2>
            <p>{date.format(new Date(first.showcaseCheckin))} – {date.format(new Date(first.showcaseCheckout))} · {stayText(first)}</p>
          </div>
          {deals.length > 1 && <div className="vhDealButtons">
            <button type="button" aria-label={prev} onClick={() => advance(track.current, -1)}><ChevronLeft /></button>
            <button type="button" aria-label={paused ? play : pause} onClick={() => setPaused(p => !p)}>{paused ? <Play /> : <Pause />}</button>
            <button type="button" aria-label={next} onClick={() => advance(track.current, 1)}><ChevronRight /></button>
          </div>}
        </div>
        <div ref={track} className="vhDealTrack" data-count={deals.length}
          onPointerEnter={e => { if (e.pointerType === "mouse") setHover(true); }}
          onPointerLeave={() => setHover(false)} onTouchStart={() => setPaused(true)}
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}>
          {deals.map(h => {
            const { promotion, suggestedSellingPrice: price } = h.offer;
            const fmt = price.currency === "USD" ? money : new Intl.NumberFormat(language, {style:"currency",currency:price.currency});
            return <Link key={h.hotelId} to={detailsUrl(h)} state={{hotel:h}} className="vhDeal">
              <img className="vhDealImage" src={h.main_photo} alt="" loading="lazy" />
              <b dir="ltr">−{promotion.percent}%</b>
              <div className="vhDealInfo">
                <span>{locationText(h)}</span>
                <h3>{h.name}</h3>
                <div><del>{fmt.format(promotion.original)}</del><strong>{fmt.format(price.amount)}</strong><ArrowUpRight aria-hidden="true" /></div>
              </div>
            </Link>;
          })}
        </div>
      </div>
    </section>
  );
}
