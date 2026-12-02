export function cardCheckoutRetryKey(kind, offerId) {
  const storageKey = `voyhaven_card_checkout:${kind}:${offerId}`;
  const existing = sessionStorage.getItem(storageKey);
  if (existing) return existing;
  const key = crypto.randomUUID();
  sessionStorage.setItem(storageKey, key);
  return key;
}
