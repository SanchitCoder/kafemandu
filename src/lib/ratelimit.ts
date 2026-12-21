import { serverEnv } from "./env";

/**
 * Fixed-window rate limiter. Uses Upstash Redis (REST) when configured — shared across serverless
 * instances — otherwise an in-memory Map (per instance; good enough as a first line of defence).
 */
const mem = new Map<string, { count: number; reset: number }>();

export async function rateLimit(key: string, max: number, windowSec: number): Promise<{ ok: boolean; retryAfter: number }> {
  const up = serverEnv.upstash();
  if (up) {
    try {
      const res = await fetch(`${up.url}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${up.token}`, "Content-Type": "application/json" },
        body: JSON.stringify([["INCR", key], ["EXPIRE", key, windowSec, "NX"], ["TTL", key]]),
        signal: AbortSignal.timeout(2500),
      });
      const out = (await res.json()) as { result: number }[];
      const count = out[0].result;
      return { ok: count <= max, retryAfter: Math.max(out[2]?.result ?? windowSec, 1) };
    } catch {
      /* fall through to memory */
    }
  }
  const now = Date.now();
  const e = mem.get(key);
  if (!e || e.reset < now) {
    mem.set(key, { count: 1, reset: now + windowSec * 1000 });
    if (mem.size > 5000) for (const [k, v] of mem) if (v.reset < now) mem.delete(k);
    return { ok: true, retryAfter: windowSec };
  }
  e.count++;
  return { ok: e.count <= max, retryAfter: Math.ceil((e.reset - now) / 1000) };
}

export function clientIp(headers: Headers): string {
  return (headers.get("x-forwarded-for")?.split(",")[0] ?? headers.get("x-real-ip") ?? "unknown").trim();
}
