// Public, read-only house data: /api/realtormfi/{sections|houses|house|filters|media}
import { NextResponse } from "next/server"
import { FLASK_URL, callFlask, json } from "../_lib/flask"
import { SHOW_HOUSE_NUMBER, SHOW_LOCATION_MAP } from "@/utils/realtormfiConfig"

const PUBLIC_OPS = new Set(["sections", "houses", "house", "filters"])
if (SHOW_LOCATION_MAP) PUBLIC_OPS.add("location")
const ALLOWED_PARAMS = new Set(["per_section", "size", "area", "q", "price_min", "price_max", "sort", "page", "per_page", "house_id"])

// While house numbers are hidden (realtormfiConfig), remove them from the data itself too, so
// they are not readable in the browser's network tab either.
function hideHouseNumbers(data) {
  if (SHOW_HOUSE_NUMBER || !data || typeof data !== "object") return data
  const strip = (house) => {
    if (!house || typeof house !== "object") return house
    const { house_number, ...rest } = house // eslint-disable-line no-unused-vars
    return rest
  }
  const out = { ...data }
  if (Array.isArray(out.houses)) out.houses = out.houses.map(strip)
  if (out.house) out.house = strip(out.house)
  if (Array.isArray(out.sections)) out.sections = out.sections.map((s) => ({ ...s, houses: (s.houses || []).map(strip) }))
  return out
}

export async function GET(request, { params }) {
  const { op } = await params
  const incoming = new URL(request.url).searchParams

  if (op === "media") {
    // Development only: images of the Flask "local" storage driver. In production images are
    // served by the storage CDN (R2 custom domain) and this returns 404 from Flask.
    const key = incoming.get("key") || ""
    if (!/^realtormfi\/[\w\-/.]+\.webp$/.test(key) || key.includes("..")) return json({ message: "Not found" }, 404)
    try {
      const upstream = await fetch(`${FLASK_URL}/realtormfi/media?key=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(15000) })
      if (!upstream.ok) return json({ message: "Not found" }, 404)
      return new NextResponse(upstream.body, {
        headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" },
      })
    } catch {
      return json({ message: "Not found" }, 404)
    }
  }

  if (!PUBLIC_OPS.has(op)) return json({ message: "Not found" }, 404)
  const search = new URLSearchParams()
  incoming.forEach((value, key) => ALLOWED_PARAMS.has(key) && search.set(key, value.slice(0, 200)))
  const text = search.toString()
  const { response } = await callFlask(op, { search: text ? `?${text}` : "", cacheSeconds: op === "location" ? 3600 : 60, transform: hideHouseNumbers })
  return response
}
