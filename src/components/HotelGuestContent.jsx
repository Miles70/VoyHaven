import { useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { getHotelInformation, getHotelReviews } from "../services/hotelsApi";
import { cleanHotelText } from "../../shared/hotelContent.js";
import "./HotelGuestContent.css";

export default function HotelGuestContent({ hotel, hotelId }) {
  const { t, language } = useLanguage();
  const [reviews, setReviews] = useState([]);
  const [reviewStatus, setReviewStatus] = useState("idle");
  const [reviewMode, setReviewMode] = useState("translated");
  const [nextOffset, setNextOffset] = useState(0);
  const [information, setInformation] = useState(language === "en" ? cleanHotelText(hotel.hotelImportantInformation) : "");
  const [infoStatus, setInfoStatus] = useState(language === "en" ? "success" : "idle");

  async function loadReviews() {
    setReviewStatus("loading");
    try {
      const result = await getHotelReviews(hotelId, language, nextOffset || 0, reviewMode);
      setReviewMode(result.mode || "translated");
      const page = (result.reviews || []).filter(review => review.source === "Nuitée");
      setReviews((current) => nextOffset ? [...current, ...page] : page);
      setNextOffset(result.nextOffset);
      setReviewStatus("success");
    } catch { setReviewStatus("error"); }
  }

  async function loadInformation() {
    setInfoStatus("loading");
    try { setInformation((await getHotelInformation(hotelId, language)).information || ""); setInfoStatus("success"); }
    catch { setInfoStatus("error"); }
  }

  const policies = (Array.isArray(hotel.policies) ? hotel.policies : [])
    .map(policy => ({ name: cleanHotelText(policy?.name), description: cleanHotelText(policy?.description) }))
    .filter(policy => policy.description);
  const minimumAge = hotel.policyAttributes?.minimumCheckInAge;
  const deposit = hotel.policyAttributes?.deposit;
  const showAge = Number.isInteger(minimumAge) && minimumAge > 0 && !policies.some(policy => /^minimum (check.in )?age$/i.test(policy.name));
  const showDeposit = deposit?.required === true && !policies.some(policy => /deposit/i.test(policy.name));
  const depositAmount = Number.isFinite(deposit?.amount) && deposit.amount >= 0 && /^[A-Z]{3}$/.test(deposit.currency)
    ? new Intl.NumberFormat(language, { style: "currency", currency: deposit.currency }).format(deposit.amount) : "";
  const hasInformation = Boolean(cleanHotelText(hotel.hotelImportantInformation));
  return <>
    {(hasInformation || policies.length > 0 || showAge || showDeposit) && <section className="hotelDetailCard hotelGuestContent">
      <h2>{t("hotelContent.information")}</h2>
      {showAge && <p><strong>{t("hotelContent.minimumAge")}</strong> · {minimumAge}</p>}
      {showDeposit && <p><strong>{t("hotelContent.deposit")}</strong>{depositAmount && ` · ${depositAmount}`}{depositAmount && deposit.basis && ` · ${cleanHotelText(deposit.basis, 80).replaceAll("_", " ")}`}</p>}
      {policies.length > 0 && <dl>{policies.map((policy, index) =>
        <div key={index}><dt><strong>{policy.name}</strong></dt><dd>{policy.description}</dd></div>
      )}</dl>}
      {information && <p className="hotelImportantText">{information}</p>}
      {hasInformation && infoStatus === "success" && !information && <p>{t("hotelContent.noInformation")}</p>}
      {infoStatus === "error" && <p role="status">{t("hotelContent.error")}</p>}
      {hasInformation && infoStatus !== "success" && <button type="button" disabled={infoStatus === "loading"} onClick={loadInformation}>{t(infoStatus === "loading" ? "hotelContent.loading" : "hotelContent.showInformation")}</button>}
    </section>}
    <section className="hotelDetailCard hotelGuestContent">
      <h2>{t("hotelContent.reviews")}</h2>
      {reviews.length > 0 && <small>Nuitée · {reviewMode === "translated" ? t("hotelContent.translation") : new Intl.DisplayNames([language], { type: "language" }).of("en")}</small>}
      {reviews.map((review, index) => <article className="hotelGuestReview" key={`${review.name}:${review.date}:${index}`}>
        <div><strong>{review.name || t("hotelContent.guest")}</strong>{review.score !== null && review.score !== undefined && <b>{review.score}/10</b>}</div>
        {review.date && <time dateTime={review.date}>{new Intl.DateTimeFormat(language === "pt" ? "pt-BR" : language, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${review.date}T00:00:00Z`))}</time>}
        {review.headline && <h3>{review.headline}</h3>}
        {review.pros && <p><strong>{t("hotelContent.pros")}: </strong>{review.pros}</p>}
        {review.cons && <p><strong>{t("hotelContent.cons")}: </strong>{review.cons}</p>}
      </article>)}
      {reviewStatus === "success" && nextOffset === null && !reviews.length && <p>{t("hotelContent.noReviews")}</p>}
      {reviewStatus === "error" && <p role="status">{t("hotelContent.error")}</p>}
      {(reviewStatus !== "success" || nextOffset !== null) && <button type="button" disabled={reviewStatus === "loading"} onClick={loadReviews}>{t(reviewStatus === "loading" ? "hotelContent.loading" : reviews.length ? "hotelContent.moreReviews" : "hotelContent.loadReviews")}</button>}
    </section>
  </>;
}
