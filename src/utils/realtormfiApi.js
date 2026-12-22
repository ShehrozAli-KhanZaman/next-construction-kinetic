// RealtorMFI houses + image management, as seen from the browser.
// Every call goes to this website's own /api/realtormfi/* routes; those route handlers talk to
// the Flask backend on the server. The backend address, the admin token (an HttpOnly cookie)
// and raw backend errors never reach the browser.

import { SHOW_HOUSE_NUMBER } from "./realtormfiConfig"

export const PLACEHOLDER_IMAGE = "/images/realtormfi/house-placeholder.svg"
export const MAX_IMAGES = 25
export const MAX_UPLOAD_MB = 15
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"]

const NETWORK_ERROR = "Couldn't connect. Check your internet connection and try again."
const GENERIC_ERROR = "Something went wrong. Please try again."

function query(params) {
  const search = new URLSearchParams()
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value))
  })
  const text = search.toString()
  return text ? `?${text}` : ""
}

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.status = status
    this.data = data
  }
}

async function request(path, { method = "GET", body, signal } = {}) {
  let response
  try {
    response = await fetch(`/api/realtormfi/${path}`, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
      credentials: "same-origin",
      cache: "no-store",
    })
  } catch (error) {
    if (error.name === "AbortError") throw error
    throw new ApiError(NETWORK_ERROR, 0)
  }
  const json = await response.json().catch(() => ({}))
  if (!response.ok) throw new ApiError(json.message || GENERIC_ERROR, response.status, json.data)
  return json.data || {}
}

// ---------- public ----------

export const fetchSections = (params, signal) => request(`sections${query(params)}`, { signal })
export const fetchHouses = (params, signal) => request(`houses${query(params)}`, { signal })
export const fetchHouse = (houseId, signal) => request(`house${query({ house_id: houseId })}`, { signal })
export const fetchFilters = (signal) => request("filters", { signal })
/** Block-level location: { precision: "block", latitude, longitude, radius_m } or { precision: "none" }. */
export const fetchLocation = (houseId, signal) => request(`location${query({ house_id: houseId })}`, { signal })

// ---------- admin (session = HttpOnly cookie set by /api/realtormfi/admin/login) ----------

export const adminLogin = (username, password) => request("admin/login", { method: "POST", body: { username, password } })
export const adminLogout = () => request("admin/logout", { method: "POST", body: {} })
export const adminMe = () => request("admin/me")
export const adminSearchHouses = (params, signal) => request(`admin/houses${query(params)}`, { signal })
export const adminGetHouse = (houseId, signal) => request(`admin/house${query({ house_id: houseId })}`, { signal })

export const deleteImage = (houseId, imageId) =>
  request("admin/image_delete", { method: "POST", body: { house_id: houseId, image_id: imageId } })

export const reorderImages = (houseId, imageIds) =>
  request("admin/images_order", { method: "POST", body: { house_id: houseId, image_ids: imageIds } })

export const setPrimaryImage = (houseId, imageId) =>
  request("admin/image_primary", { method: "POST", body: { house_id: houseId, image_id: imageId } })

/**
 * Shrink very large photos in the browser before upload (max 2560 px, JPEG 88%).
 * Phone photos of 5-12 MB become ~1 MB, uploads are faster, and they stay under hosting body
 * limits. The server still makes its own optimised WebP versions.
 */
async function prepareImage(file) {
  const MAX_SIDE = 2560
  if (file.size <= 3 * 1024 * 1024 && typeof createImageBitmap === "undefined") return file
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    if (scale === 1 && file.size <= 3 * 1024 * 1024) {
      bitmap.close?.()
      return file
    }
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const ctx = canvas.getContext("2d")
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close?.()
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88))
    if (!blob) return file
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" })
  } catch {
    return file
  }
}

// Multipart upload with progress (fetch has no upload progress, so XMLHttpRequest is used).
async function uploadForm(op, fields, fileField, file, onProgress) {
  const prepared = await prepareImage(file)
  return new Promise((resolve, reject) => {
    const form = new FormData()
    Object.entries(fields).forEach(([k, v]) => form.append(k, String(v)))
    form.append(fileField, prepared, prepared.name)
    const xhr = new XMLHttpRequest()
    xhr.open("POST", `/api/realtormfi/admin/${op}`)
    xhr.withCredentials = true
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) onProgress(Math.round((event.loaded / event.total) * 100))
    }
    xhr.onload = () => {
      let json = {}
      try {
        json = JSON.parse(xhr.responseText)
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300) return resolve(json.data || {})
      const fileError = json.data?.results?.find((r) => !r.ok)?.error
      reject(new ApiError(fileError || json.message || "Upload failed. Please try again.", xhr.status, json.data))
    }
    xhr.onerror = () => reject(new ApiError(NETWORK_ERROR, 0))
    xhr.send(form)
  })
}

export const uploadImage = (houseId, file, onProgress) =>
  uploadForm("images_upload", { house_id: houseId }, "images", file, onProgress)

export const replaceImage = (houseId, imageId, file, onProgress) =>
  uploadForm("image_replace", { house_id: houseId, image_id: imageId }, "image", file, onProgress)

// ---------- formatting ----------

/**
 * Size as people say it in DHA: whole multiples of 20 Marla become Kanal
 * (20 Marla -> "1 Kanal", 40 -> "2 Kanal"); everything else stays as listed ("10 Marla").
 */
export function sizeName(sizeLabel, sizeMarla) {
  const marla = Number(sizeMarla)
  if (marla >= 20 && Number.isInteger(marla / 20)) return `${marla / 20} Kanal`
  return sizeLabel || (marla ? `${marla} Marla` : "")
}

export const houseSize = (house) => sizeName(house.size_label, house.size_marla)

/** Largest size first: 2 Kanal, 1 Kanal, 10 Marla, 8 Marla, 5 Marla. Unknown sizes last. */
export function sortSectionsLargestFirst(sections) {
  return [...sections].sort((a, b) => (Number(b.size_marla) || -1) - (Number(a.size_marla) || -1))
}

/** Card / page heading. Uses the house number only while SHOW_HOUSE_NUMBER is on. */
export function houseHeading(house) {
  if (SHOW_HOUSE_NUMBER && house.house_number) return `House ${house.house_number}`
  return [houseSize(house), "House"].filter(Boolean).join(" ")
}

export function houseTitle(house) {
  return [houseHeading(house), house.area].filter(Boolean).join(", ")
}

// Bare answers that say nothing on their own as a chip ("Yes" without its column name).
const EMPTY_ANSWERS = new Set(["no", "none", "nil", "n/a", "na", "-", "--", "0", "x", "yes", "y"])

/** Feature chips without bare "No"/"Yes" answers or repeats (the API also does this after its next deploy). */
export function houseFeatures(house) {
  const seen = new Set()
  return (house.features || []).filter((f) => {
    const key = String(f || "").trim().toLowerCase()
    if (!key || EMPTY_ANSWERS.has(key) || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function houseCode(house) {
  return `RMFI-${String(house.house_id).padStart(4, "0")}`
}

export function whatsappLink(phone, house) {
  const digits = String(phone || "").replace(/[^\d]/g, "")
  if (!digits) return null
  const text = `Hi, I saw a ${houseTitle(house)} (${houseCode(house)}, ${house.price_label}) on RealtorMFI.com and would like to know more.`
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}

export function coverSrc(cover, variant = "card") {
  return cover?.[variant] || cover?.card || cover?.large || PLACEHOLDER_IMAGE
}

export function coverSrcSet(cover) {
  if (!cover || cover.is_default || !cover.thumb) return undefined
  return `${cover.thumb} 480w, ${cover.card} 960w, ${cover.large} 1920w`
}
