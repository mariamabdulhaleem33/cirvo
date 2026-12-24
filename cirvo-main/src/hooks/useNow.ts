import { useSyncExternalStore } from "react";

/**
 * Cached "now". getSnapshot MUST return a stable value between store
 * notifications — returning Date.now() directly would produce a new value
 * on every read, which React interprets as a store change and loops
 * re-renders ("Maximum update depth exceeded").
 */
let cachedNow = Date.now();

function subscribe(onTick: () => void) {
  // Refresh immediately so a freshly mounted reader doesn't see stale time.
  cachedNow = Date.now();
  const id = window.setInterval(() => {
    cachedNow = Date.now();
    onTick();
  }, 30_000);
  return () => window.clearInterval(id);
}

function getSnapshot(): number {
  return cachedNow;
}

/**
 * Current time in epoch ms, re-rendered every 30s.
 * The render-safe way to compare dates against "now" (calling Date.now()
 * during render is impure and breaks memoization guarantees).
 */
export function useNow(): number {
  return useSyncExternalStore(subscribe, getSnapshot);
}
