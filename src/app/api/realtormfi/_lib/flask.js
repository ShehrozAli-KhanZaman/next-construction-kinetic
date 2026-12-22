// Server-only bridge between the website's /api/realtormfi/* routes and the Flask backend.
// Only imported by route handlers (server side). The browser never sees the Flask address, the admin token, or raw backend error text.
import { NextResponse } from "next/server"

export const FLASK_URL = (process.env.REALTORMFI_API_URL || "https://api.real-exchange.com:9001").replace(/\/$/, "")

export const ADMIN_COOKIE = "rmfi_admin"
export const ADMIN_COOKIE_PATH = "/api/realtormfi/admin"
export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024

export const FRIENDLY_ERROR = "We couldn't load this right now. Please try again in a moment."
const UNREACHABLE = "The service is temporarily unavailable. Please try again in a moment."

function json(body, status, headers = {}) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } })
}

/**
 * Call Flask /realtormfi/<op> and turn the reply into a response for the browser.
 * 5xx replies and network failures become a short friendly message; the details are logged
 * on the server only.
 */
export async function callFlask(op, { method = "GET", search = "", headers = {}, body, timeoutMs = 30000, cacheSeconds, transform } = {}) {
  let upstream
  try {
    upstream = await fetch(`${FLASK_URL}/realtormfi/${op}${search}`, {
      method,
      headers,
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    })
  } catch (error) {
    console.error(`[realtormfi] ${method} ${op} unreachable:`, error?.message)
    return { response: json({ message: UNREACHABLE }, 503), status: 503 }
  }

  const payload = await upstream.json().catch(() => ({}))
  if (upstream.status >= 500) {
    console.error(`[realtormfi] ${method} ${op} -> ${upstream.status}:`, payload?.log || payload?.message)
    return { response: json({ message: FRIENDLY_ERROR }, 502), status: upstream.status }
  }
  const out = { message: payload.message || (upstream.ok ? "Success" : FRIENDLY_ERROR) }
  if (payload.data !== undefined) out.data = upstream.ok && transform ? transform(payload.data) : payload.data
  const cache =
    upstream.ok && cacheSeconds
      ? { "Cache-Control": `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}, stale-while-revalidate=300` }
      : {}
  return { response: json(out, upstream.status, cache), status: upstream.status, data: payload.data }
}

/** Reject cross-site POSTs (on top of the SameSite=Strict cookie). */
export function sameOrigin(request) {
  const origin = request.headers.get("origin")
  if (!origin) return true // same-origin fetches from older browsers / server-side calls
  try {
    return new URL(origin).host === request.headers.get("host")
  } catch {
    return false
  }
}

export function clientIpHeaders(request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip")
  return ip ? { "X-Forwarded-For": ip } : {}
}

export { json }
