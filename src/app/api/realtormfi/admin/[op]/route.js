// Realtor image management: /api/realtormfi/admin/<op>
// The Flask admin token lives only in an HttpOnly cookie scoped to this path; page scripts
// never see it, and it is added to the Flask request here on the server.
import { cookies } from "next/headers"
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_PATH,
  MAX_UPLOAD_BYTES,
  callFlask,
  clientIpHeaders,
  json,
  sameOrigin,
} from "../../_lib/flask"

// website op -> Flask op
const GET_OPS = { me: "admin_me", houses: "admin_houses", house: "admin_house", images: "images" }
const POST_JSON_OPS = { image_delete: "image_delete", images_order: "images_order", image_primary: "image_primary" }
const POST_UPLOAD_OPS = { images_upload: "images_upload", image_replace: "image_replace" }
const GET_PARAMS = new Set(["q", "size", "area", "listed", "images", "page", "per_page", "sort", "house_id", "price_min", "price_max"])

const cookieOptions = (maxAge) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: ADMIN_COOKIE_PATH,
  maxAge,
})

async function token() {
  return (await cookies()).get(ADMIN_COOKIE)?.value
}

async function withAuth(op, init) {
  const t = await token()
  if (!t) return json({ message: "Please sign in to manage images." }, 401)
  const { response, status } = await callFlask(op, { ...init, headers: { ...(init.headers || {}), Authorization: `Bearer ${t}` } })
  if (status === 401) response.cookies.set(ADMIN_COOKIE, "", cookieOptions(0))
  return response
}

export async function GET(request, { params }) {
  const { op } = await params
  const flaskOp = GET_OPS[op]
  if (!flaskOp) return json({ message: "Not found" }, 404)
  const search = new URLSearchParams()
  new URL(request.url).searchParams.forEach((v, k) => GET_PARAMS.has(k) && search.set(k, v.slice(0, 200)))
  const text = search.toString()
  return withAuth(flaskOp, { search: text ? `?${text}` : "" })
}

export async function POST(request, { params }) {
  const { op } = await params
  if (!sameOrigin(request)) return json({ message: "Request blocked." }, 403)

  if (op === "login") {
    const body = await request.json().catch(() => ({}))
    const { response, status, data } = await callFlask("admin_login", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...clientIpHeaders(request) },
      body: JSON.stringify({ username: String(body.username || ""), password: String(body.password || "") }),
    })
    if (status !== 200 || !data?.token) return response
    const maxAge = Math.max(60, Math.floor((new Date(data.expires_at).getTime() - Date.now()) / 1000))
    const ok = json({ message: "Signed in", data: { username: data.username, expires_at: data.expires_at } }, 200)
    ok.cookies.set(ADMIN_COOKIE, data.token, cookieOptions(maxAge))
    return ok
  }

  if (op === "logout") {
    const res = json({ message: "Signed out" }, 200)
    res.cookies.set(ADMIN_COOKIE, "", cookieOptions(0))
    return res
  }

  if (POST_JSON_OPS[op]) {
    const body = await request.text()
    if (body.length > 20000) return json({ message: "Request too large." }, 413)
    return withAuth(POST_JSON_OPS[op], { method: "POST", headers: { "Content-Type": "application/json" }, body })
  }

  if (POST_UPLOAD_OPS[op]) {
    const length = Number(request.headers.get("content-length") || 0)
    if (length > MAX_UPLOAD_BYTES) return json({ message: "This photo is too large. Please use a smaller image." }, 413)
    const body = await request.arrayBuffer()
    if (body.byteLength > MAX_UPLOAD_BYTES) return json({ message: "This photo is too large. Please use a smaller image." }, 413)
    return withAuth(POST_UPLOAD_OPS[op], {
      method: "POST",
      headers: { "Content-Type": request.headers.get("content-type") || "" },
      body,
      timeoutMs: 120000,
    })
  }

  return json({ message: "Not found" }, 404)
}
