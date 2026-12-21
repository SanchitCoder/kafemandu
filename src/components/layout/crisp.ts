"use client";
/** Lazy Crisp loader. Nothing is fetched until warmCrisp() (idle, after consent) or loadCrisp() (user clicked Live chat). */
let loading: Promise<void> | null = null;

export function loadCrisp(id: string): Promise<void> {
  if (loading) return loading;
  loading = new Promise<void>((resolve, reject) => {
    window.$crisp = window.$crisp ?? [];
    window.CRISP_WEBSITE_ID = id;
    // We provide the one and only launcher (the Contact menu), so keep Crisp's own bubble hidden.
    window.$crisp.push(["do", "chat:hide"]);
    window.$crisp.push(["on", "chat:closed", () => window.$crisp?.push(["do", "chat:hide"])]);
    const s = document.createElement("script");
    s.src = "https://client.crisp.chat/l.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { loading = null; reject(new Error("Crisp failed to load")); };
    document.head.appendChild(s);
  });
  return loading;
}

export function warmCrisp(id: string) {
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback;
  const go = () => { void loadCrisp(id).catch(() => {}); };
  if (idle) idle(go); else window.setTimeout(go, 1);
}

export function openCrispChat() {
  window.$crisp?.push(["do", "chat:show"]);
  window.$crisp?.push(["do", "chat:open"]);
}
