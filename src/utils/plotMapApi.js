import { getStoredToken, loginUser } from "./auth"
import { baseURL } from "./common"

async function authToken() {
  let token = getStoredToken()
  if (token) return token
  const loginResult = await loginUser({ user_phone: "", user_pw: "", isAdmin: false })
  return loginResult?.data?.auth_token || null
}

function query(params) {
  const search = new URLSearchParams()
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value))
    }
  })
  const value = search.toString()
  return value ? `?${value}` : ""
}

async function plotMapGet(operation, params, signal) {
  const token = await authToken()
  if (!token) {
    throw new Error("Could not sign in to load the plot map.")
  }
  const response = await fetch(`${baseURL}/plot-map/${operation}${query(params)}`, {
    method: "GET",
    headers: {
      "Auth-Token": token,
    },
    signal,
    cache: "no-store",
  })
  const json = await response.json().catch(() => ({}))
  if (!response.ok || (json.status_code ?? response.status) >= 400) {
    throw new Error(json.message || "The plot map request failed.")
  }
  if (json.data === undefined) {
    throw new Error("The server returned an empty response.")
  }
  return json.data
}

export function fetchPlotMapAreas(search = "", signal) {
  return plotMapGet("areas", { search, limit: 200 }, signal)
}

export function fetchPlotMapBlocks(area, search = "", signal) {
  return plotMapGet("blocks", { area, search, limit: 500 }, signal)
}

export function fetchPlotMapPlots(params, signal) {
  return plotMapGet("plots", params, signal)
}

export function fetchPlotMapMarkers(params, signal) {
  return plotMapGet(
    "markers",
    {
      west: Number(params.west.toFixed(5)),
      south: Number(params.south.toFixed(5)),
      east: Number(params.east.toFixed(5)),
      north: Number(params.north.toFixed(5)),
      zoom: Number(params.zoom.toFixed(2)),
      listing: params.listing,
      inventory: "realtor",
    },
    signal
  )
}

export function fetchPlotMapDetail(plotId, signal) {
  return plotMapGet("plot", { plot_id: plotId }, signal)
}

export function fetchPlotMapByPlace(params, signal) {
  return plotMapGet("plot", params, signal)
}

export function splitListingLocation(location) {
  const marker = " - "
  const text = String(location || "").trim()
  const first = text.indexOf(marker)
  const last = text.lastIndexOf(marker)
  if (first <= 0) return null
  const area = text.slice(0, first).trim()
  const block = text.slice(last + marker.length).trim()
  if (!area || !block || area === block) return null
  return { area, block }
}

export function plotNumberText(value) {
  if (value == null) return ""
  const text = String(value).trim()
  if (!text || text === "0" || text.toLowerCase() === "na" || text.toLowerCase() === "sold") {
    return ""
  }
  return text
}
