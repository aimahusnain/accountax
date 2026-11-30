import { NextRequest } from "next/server"

const buckets = new Map<string, number[]>()

// Simple in-memory sliding-window rate limiter.
// NOTE: state resets on server restart and is per-instance — fine for a
// single-instance deployment, swap for Redis/Upstash if you scale out.
export function rateLimit(
  req: NextRequest,
  scope: string,
  limit: number,
  windowMs: number
): boolean {
  if (buckets.size > 10_000) buckets.clear()

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  const key = `${scope}:${ip}`
  const now = Date.now()

  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs)
  if (hits.length >= limit) {
    buckets.set(key, hits)
    return false
  }

  hits.push(now)
  buckets.set(key, hits)
  return true
}
