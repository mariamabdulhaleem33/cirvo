import { useSyncExternalStore } from "react";

let cachedNow = Date.now();

function subscribe(onTick: () => void) {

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

export function useNow(): number {
  return useSyncExternalStore(subscribe, getSnapshot);
}
