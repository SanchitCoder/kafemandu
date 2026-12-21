import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { site } from "@/content/site";

export const runtime = "edge";

/** Branded Open Graph image: /og?title=… (maroon field, cream wordmark, arch + plate mark). */
export function GET(req: NextRequest) {
  const title = (req.nextUrl.searchParams.get("title") ?? site.tagline).slice(0, 90);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#7f0d15", color: "#f6efe3", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="52" height="60" viewBox="0 0 26 30" fill="none">
            <path d="M2 29V13C2 6.9 6.9 2 13 2s11 4.9 11 11v16" stroke="#f6efe3" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="13" cy="19" r="5.2" stroke="#f6efe3" strokeWidth="2.2" />
          </svg>
          <div style={{ fontSize: 40, letterSpacing: 10, fontWeight: 700 }}>KAFEMANDU</div>
        </div>
        <div style={{ fontSize: title.length > 40 ? 68 : 84, lineHeight: 1.05, fontWeight: 700, maxWidth: 980 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, color: "#ebd2a8" }}>
          <span>Café &amp; Pan-Asian · Kathmandu · Pokhara</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
