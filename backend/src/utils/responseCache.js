const MAX_ENTRIES = 200;
const store = new Map();

export function getCached(key) {
  const entry = store.get(key);
  if (!entry) return undefined;
  if (Date.now() >= entry.expiresAt) {
    store.delete(key);
    return undefined;
  }
  // Refresh insertion order for lightweight LRU eviction
  store.delete(key);
  store.set(key, entry);
  return entry.value;
}

export function setCached(key, value, ttlMs = 60_000) {
  if (store.size >= MAX_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey !== undefined) store.delete(oldestKey);
  }
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function invalidateCachePrefix(prefix = "") {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}

export function publicCacheHeaders(res, maxAgeSeconds = 60, staleWhileRevalidateSeconds = 300) {
  res.setHeader(
    "Cache-Control",
    `public, max-age=${maxAgeSeconds}, s-maxage=${maxAgeSeconds}, stale-while-revalidate=${staleWhileRevalidateSeconds}`,
  );
}
