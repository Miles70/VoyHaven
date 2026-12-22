// Reference rates are for discovery estimates only, never payment conversion.
// Keep all bookable offers in the existing USD checkout currency.
const url = 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml';
let cached;
let pending;

export function parseEcbReference(xml, now = Date.now()) {
  const date = xml.match(/\btime=['"](\d{4}-\d{2}-\d{2})['"]/)?.[1];
  const timestamp = Date.parse(date);
  if (!date || !Number.isFinite(timestamp) || timestamp > now + 86400000 || now - timestamp > 7 * 86400000) {
    throw new Error('Unavailable or stale reference exchange rates.');
  }
  const rates = { EUR: 1 };
  for (const match of xml.matchAll(/currency=['"]([A-Z]{3})['"]\s+rate=['"]([\d.]+)['"]/g)) {
    const rate = Number(match[2]);
    if (Number.isFinite(rate) && rate > 0) rates[match[1]] = rate;
  }
  return { date, rates };
}

async function readReference() {
  if (cached && cached.expires > Date.now()) return cached.value;
  pending ||= (async () => {
    const response = await fetch(url, { signal: AbortSignal.timeout(3500) });
    if (!response.ok) throw new Error('Reference exchange rates unavailable.');
    const value = parseEcbReference(await response.text());
    cached = { value, expires: Date.now() + 60 * 60 * 1000 };
    return value;
  })().finally(() => { pending = undefined; });
  return pending;
}

export async function convertSmartBudget(criteria, currency, read = readReference) {
  const budget = criteria.budget;
  if (!budget || budget.currency === currency) return { criteria };
  try {
    const { date, rates } = await read();
    if (!(rates[currency] > 0 && rates[budget.currency] > 0)) throw new Error('Unsupported budget currency.');
    const amount = budget.amount * rates[currency] / rates[budget.currency];
    if (!Number.isFinite(amount) || amount <= 0) throw new Error('Invalid budget conversion.');
    return {
      criteria: { ...criteria, budget: { ...budget, amount, currency } },
      budgetReference: { amount: budget.amount, currency: budget.currency, approximateAmount: amount,
        approximateCurrency: currency, date },
    };
  } catch {
    throw Object.assign(new Error('Budget currency conversion temporarily unavailable.'), { statusCode: 503 });
  }
}
