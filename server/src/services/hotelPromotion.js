// https://docs.nuitee.com/docs/perks-and-promotions
// Compare like-for-like guest totals only, never net cost or a different room.
function cents(value, currency) {
  const entries = (Array.isArray(value) ? value : [value]).filter(item => item?.currency === currency);
  if (entries.length !== 1) return null;
  const amount = entries[0].amount;
  if (!['number', 'string'].includes(typeof amount) || !(Number(amount) > 0)) return null;
  const result = Math.round(Number(amount) * 100);
  return Number.isSafeInteger(result) && result > 0 ? result : null;
}

export function hotelPromotion(room) {
  const currency = room?.offerRetailRate?.currency;
  if (!/^[A-Z]{3}$/.test(currency)) return null;
  const price = cents(room.offerRetailRate, currency);
  if (!price) return null;
  let before = cents(room.offerInitialPrice, currency);
  if (room.offerInitialPrice == null) {
    const rates = room.rates;
    if (!Array.isArray(rates) || !rates.length) return null;
    let sum = 0;
    before = 0;
    for (const rate of rates) {
      const retail = rate?.retailRate;
      const total = cents(retail?.total, currency);
      // Older responses sometimes include a public comparison price only.
      // Require an applied promotion in that case.
      const original = cents(retail?.initialPrice ??
        (Array.isArray(retail?.promotions) && retail.promotions.some(p => Number(p?.discount) > 0)
          ? retail.suggestedSellingPrice : null), currency);
      if (!total || !original || original < total) return null;
      sum += total;
      before += original;
    }
    if (sum !== price) return null;
  }
  if (!Number.isSafeInteger(before) || before <= price) return null;
  const percent = Math.floor((before - price) * 100 / before);
  return percent > 0 && percent < 100 ? { original: before / 100, percent } : null;
}
