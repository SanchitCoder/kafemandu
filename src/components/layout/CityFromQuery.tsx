"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { outletSlugs, type OutletSlug } from "@/content/outlets";
import { useCity } from "@/providers/Providers";

function Inner() {
  const params = useSearchParams();
  const { setCity } = useCity();
  const q = params.get("outlet") as OutletSlug | null;
  useEffect(() => { if (q && outletSlugs.includes(q)) setCity(q); }, [q, setCity]);
  return null;
}

/** `?outlet=pokhara` selects that outlet globally (so links from outlet cards pre-select the city). */
export function CityFromQuery() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
