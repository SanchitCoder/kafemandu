"use client";

import type { AnchorHTMLAttributes } from "react";
import { track, type AnalyticsEvent } from "@/lib/analytics";

/** An <a> that fires an analytics event on click (no-op without consent). */
export function TrackedLink({ event, params, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { event: AnalyticsEvent; params?: Record<string, string | number | boolean> }) {
  return <a {...rest} onClick={(e) => { track(event, params); rest.onClick?.(e); }} />;
}
