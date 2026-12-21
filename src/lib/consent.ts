"use client";
/** Cookie consent store (localStorage) + tiny pub/sub so React and script loaders can react. */
export type ConsentValue = "all" | "essential" | null;
const KEY = "kafemandu:consent:v1";
const listeners = new Set<() => void>();

export function getConsent(): ConsentValue {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "all" || v === "essential" ? v : null;
  } catch { return null; }
}
export function setConsent(v: Exclude<ConsentValue, null>) {
  try { window.localStorage.setItem(KEY, v); } catch { /* storage blocked: keep in memory only */ }
  listeners.forEach((l) => l());
}
export function clearConsent() {
  try { window.localStorage.removeItem(KEY); } catch {}
  listeners.forEach((l) => l());
}
export function subscribeConsent(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => { listeners.delete(cb); window.removeEventListener("storage", cb); };
}
