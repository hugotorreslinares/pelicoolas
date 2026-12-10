/**
 * Short-lived in-process cache for TMDB GETs. TMDB answers are identical for
 * every visitor, and Vercel's Fluid Compute reuses function instances across
 * requests, so this Map survives warm invocations: repeated misses of the
 * CDN (pages, API routes, different query strings that resolve to the same
 * TMDB call) stop paying a TMDB round-trip each. Concurrent identical
 * requests share one in-flight promise.
 *
 * Not shared across instances/regions and reset on cold start — it is a
 * latency optimisation, never a source of truth. Failures are not cached.
 */
const TTL_MS = 5 * 60 * 1000;
const MAX_ENTRIES = 300;

interface Entry {
  readonly expiresAt: number;
  readonly value: Promise<unknown>;
}

const entries = new Map<string, Entry>();

export function cachedTmdb<T>(
  key: string,
  load: () => Promise<T>,
  now: () => number = Date.now,
): Promise<T> {
  const hit = entries.get(key);
  if (hit && hit.expiresAt > now()) {
    // Re-insert so the Map's insertion order doubles as LRU order.
    entries.delete(key);
    entries.set(key, hit);
    return hit.value as Promise<T>;
  }

  const value = load().catch((error: unknown) => {
    if (entries.get(key)?.value === value) entries.delete(key);
    throw error;
  });
  entries.set(key, { expiresAt: now() + TTL_MS, value });

  if (entries.size > MAX_ENTRIES) {
    const oldest = entries.keys().next().value;
    if (oldest !== undefined) entries.delete(oldest);
  }
  return value;
}

export function clearTmdbCache(): void {
  entries.clear();
}
