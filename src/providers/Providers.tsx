"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { defaultOutlet, outletSlugs, type OutletSlug } from "@/content/outlets";
import type { PublicConfig } from "@/lib/env";

const ConfigCtx = createContext<PublicConfig | null>(null);
export const useConfig = () => {
  const c = useContext(ConfigCtx);
  if (!c) throw new Error("useConfig must be used inside <Providers>");
  return c;
};

interface CityCtxValue { city: OutletSlug; setCity: (c: OutletSlug) => void }
const CityCtx = createContext<CityCtxValue | null>(null);
export const useCity = () => {
  const c = useContext(CityCtx);
  if (!c) throw new Error("useCity must be used inside <Providers>");
  return c;
};

const CITY_KEY = "kafemandu:city";

export function Providers({ config, children }: { config: PublicConfig; children: ReactNode }) {
  // Server + first client render use the default so markup matches; the saved choice is applied after mount.
  const [city, setCityState] = useState<OutletSlug>(defaultOutlet);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CITY_KEY) as OutletSlug | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- saved city is applied after mount so SSR markup matches
      if (saved && outletSlugs.includes(saved)) setCityState(saved);
    } catch { /* storage unavailable */ }
  }, []);

  const setCity = useCallback((c: OutletSlug) => {
    setCityState(c);
    try { window.localStorage.setItem(CITY_KEY, c); } catch {}
  }, []);

  const cityValue = useMemo(() => ({ city, setCity }), [city, setCity]);
  return (
    <ConfigCtx.Provider value={config}>
      <CityCtx.Provider value={cityValue}>{children}</CityCtx.Provider>
    </ConfigCtx.Provider>
  );
}
