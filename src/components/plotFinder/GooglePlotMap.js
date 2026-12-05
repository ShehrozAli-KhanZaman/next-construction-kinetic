"use client"

import { useEffect, useRef, useState } from "react"
import { Layers } from "lucide-react"
import { fetchPlotMapMarkers } from "@/utils/plotMapApi"
import {
  MAP_AREA_ZOOM,
  MAP_BLOCK_ZOOM,
  MAP_CLOSE_ZOOM,
  MAP_MAX_ZOOM,
  MAP_MIN_ZOOM,
  MAP_OVERVIEW_ZOOM,
  PLOT_MAP_PHASES,
  centerForArea,
  phaseLabel,
} from "@/lib/plotMapPhases"

const SCRIPT_ID = "realtor-google-maps"

function googleMapsApiKey() {
  return (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "").trim()
}

function loadGoogleMaps(apiKey) {
  if (window.google?.maps?.Map) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const fail = () => reject(new Error("Google Maps is unavailable"))
    const ready = () => {
      if (window.google?.maps?.Map) resolve()
      else fail()
    }
    const callbackName = "__realtorGoogleMapsReady"
    window[callbackName] = () => {
      delete window[callbackName]
      ready()
    }
    const existing = document.getElementById(SCRIPT_ID)
    if (existing) {
      const timer = window.setInterval(() => {
        if (!window.google?.maps?.Map) return
        window.clearInterval(timer)
        resolve()
      }, 50)
      window.setTimeout(() => {
        window.clearInterval(timer)
        if (!window.google?.maps?.Map) fail()
      }, 8000)
      return
    }
    const script = document.createElement("script")
    script.id = SCRIPT_ID
    script.async = true
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly&callback=${callbackName}`
    script.onerror = fail
    document.head.appendChild(script)
  })
}

function listingKind(value) {
  return value === "property" || value === "classified" || value === "house" ? value : undefined
}

function node(tag, className, text) {
  const element = document.createElement(tag)
  element.className = className
  if (text) element.textContent = text
  return element
}

function googleMapsUrl(latitude, longitude) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${latitude},${longitude}`)}`
}

function googleDirectionsUrl(latitude, longitude) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${latitude},${longitude}`)}&travelmode=driving`
}

const MAP_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>'
const DRIVE_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21 3 3 10.5l7.1 2.4L12.5 20 21 3z"/></svg>'
const COPY_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 7V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2zm2-2v2h6a2 2 0 0 1 2 2v8h2V5H10zM6 9v10h8V9H6z"/></svg>'
const CALL_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 7a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11 11 0 0 0 .57 3.6 1 1 0 0 1-.25 1L6.6 10.8z"/></svg>'
const WHATSAPP_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.16h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 13.9c-.24.68-1.4 1.25-1.94 1.33-.5.07-1.12.1-1.81-.11-.41-.13-.95-.31-1.64-.61-2.88-1.25-4.76-4.16-4.9-4.35-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.26.64-.38 1.02-.38.12 0 .23 0 .33.01.3.01.45.03.65.5.24.58.82 2 .89 2.15.07.14.12.32.02.51-.1.19-.14.31-.28.48-.14.16-.3.37-.42.49-.14.14-.29.29-.12.56.16.26.73 1.2 1.57 1.95 1.08.96 1.99 1.26 2.27 1.4.28.14.44.12.6-.07.17-.19.7-.81.88-1.09.19-.28.38-.23.64-.14.26.1 1.66.78 1.94.92.29.14.48.21.55.33.07.12.07.68-.17 1.36z"/></svg>'

const OFFICE_PHONE = "923204300002"

function iconAction(tag, label, svg, title) {
  const element = node(tag, "pf-plot-icon")
  element.title = title
  element.setAttribute("aria-label", title)
  element.innerHTML = `${svg}<span>${label}</span>`
  return element
}

function buildPlotCard(plot) {
  const place = [plot.area, plot.block].filter(Boolean).join(" · ")
  const card = node("div", "pf-plot-card")
  const meta = node("div", "pf-plot-card-meta")
  meta.append(
    node("div", "pf-plot-card-place", place || "Area"),
    node("div", "pf-plot-card-size", plot.size || "")
  )
  card.append(node("div", "pf-plot-card-number", `Plot ${plot.plotNumber}`), meta)

  const open = iconAction("a", "Maps", MAP_ICON, "Open in Google Maps")
  open.href = googleMapsUrl(plot.latitude, plot.longitude)
  open.target = "_blank"
  open.rel = "noreferrer"

  const navigate = iconAction("button", "Drive", DRIVE_ICON, "Get directions")
  navigate.type = "button"
  navigate.addEventListener("click", (event) => {
    event.preventDefault()
    event.stopPropagation()
    window.open(googleDirectionsUrl(plot.latitude, plot.longitude), "_blank", "noopener,noreferrer")
  })

  const copy = iconAction("button", "Copy", COPY_ICON, "Copy coordinates")
  copy.type = "button"
  copy.addEventListener("click", (event) => {
    event.preventDefault()
    event.stopPropagation()
    const label = copy.querySelector("span")
    const value = `${plot.latitude}, ${plot.longitude}`
    navigator.clipboard.writeText(value).then(
      () => {
        if (label) label.textContent = "Copied"
      },
      () => {
        if (label) label.textContent = "Failed"
      }
    )
  })

  const call = iconAction("a", "Call", CALL_ICON, "Call")
  call.classList.add("pf-plot-icon-call")
  call.href = `tel:+${OFFICE_PHONE}`

  const whatsapp = iconAction("a", "WhatsApp", WHATSAPP_ICON, "WhatsApp")
  whatsapp.classList.add("pf-plot-icon-wa")
  whatsapp.href = `https://wa.me/${OFFICE_PHONE}`
  whatsapp.target = "_blank"
  whatsapp.rel = "noreferrer"

  const contact = node("div", "pf-plot-card-contact")
  contact.append(call, whatsapp)

  const actions = node("div", "pf-plot-card-actions")
  actions.append(open, navigate, copy)
  card.append(actions, contact)
  return card
}

function buildSimpleCard(title, hint) {
  const card = node("div", "pf-pin-card")
  card.append(node("div", "pf-pin-card-title", title), node("div", "pf-pin-card-hint", hint))
  return card
}

export default function GooglePlotMap({
  className = "",
  selected = null,
  focusArea,
  focusPoint = null,
  listing,
  showNearby = true,
  onUnavailable,
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const selectedRef = useRef(selected)
  const focusAreaRef = useRef(focusArea || "")
  const listingRef = useRef(listing || "")
  const showNearbyRef = useRef(showNearby)
  const syncRef = useRef(() => {})
  const unavailableRef = useRef(onUnavailable)
  const [satellite, setSatellite] = useState(true)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  selectedRef.current = selected
  focusAreaRef.current = focusArea || ""
  listingRef.current = listing || ""
  showNearbyRef.current = showNearby
  unavailableRef.current = onUnavailable

  useEffect(() => {
    const key = googleMapsApiKey()
    if (!key || !containerRef.current) {
      setFailed(true)
      unavailableRef.current?.()
      return
    }
    let cancelled = false
    let release = () => {}
    const previousAuth = window.gm_authFailure
    window.gm_authFailure = () => {
      if (!cancelled) {
        setFailed(true)
        unavailableRef.current?.()
      }
    }
    loadGoogleMaps(key).catch(() => {
      if (!cancelled) {
        setFailed(true)
        unavailableRef.current?.()
      }
    })
    const wait = window.setInterval(() => {
      if (cancelled || !window.google?.maps?.Map || !containerRef.current || mapRef.current) return
      window.clearInterval(wait)
      try {
        const maps = window.google.maps
        const map = new maps.Map(containerRef.current, {
          center: { lat: 31.47, lng: 74.36 },
          zoom: MAP_OVERVIEW_ZOOM,
          minZoom: MAP_MIN_ZOOM,
          maxZoom: MAP_MAX_ZOOM,
          mapTypeId: "hybrid",
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          zoomControlOptions: { position: maps.ControlPosition.RIGHT_BOTTOM },
          clickableIcons: false,
          gestureHandling: "greedy",
        })
        mapRef.current = map
        const info = new maps.InfoWindow({ disableAutoPan: true, maxWidth: 248 })
        let pinned = false
        let hideTimer = 0
        const closeCard = () => {
          window.clearTimeout(hideTimer)
          pinned = false
          info.close()
        }
        const scheduleHide = () => {
          window.clearTimeout(hideTimer)
          if (pinned) return
          hideTimer = window.setTimeout(() => info.close(), 220)
        }
        const showCard = (longitude, latitude, card, pin) => {
          window.clearTimeout(hideTimer)
          if (pin) pinned = true
          card.addEventListener("mouseenter", () => window.clearTimeout(hideTimer))
          card.addEventListener("mouseleave", scheduleHide)
          info.setContent(card)
          info.setPosition({ lat: latitude, lng: longitude })
          info.open({ map })
        }
        map.addListener("click", closeCard)

        const placePin = (element, longitude, latitude, anchor) => {
          const overlay = new maps.OverlayView()
          overlay.position = new maps.LatLng(latitude, longitude)
          element.style.position = "absolute"
          element.style.transform = anchor === "bottom" ? "translate(-50%, -100%)" : "translate(-50%, -50%)"
          overlay.onAdd = function onAdd() {
            this.getPanes()?.overlayMouseTarget.appendChild(element)
          }
          overlay.draw = function draw() {
            const point = this.getProjection()?.fromLatLngToDivPixel(this.position)
            if (!point) return
            element.style.left = `${point.x}px`
            element.style.top = `${point.y}px`
          }
          overlay.onRemove = function onRemove() {
            element.remove()
          }
          overlay.setMap(map)
          return overlay
        }

        const phaseMarkers = []
        const bounds = new maps.LatLngBounds()
        for (const phase of PLOT_MAP_PHASES) {
          bounds.extend({ lat: phase.center[1], lng: phase.center[0] })
          const pin = document.createElement("button")
          pin.type = "button"
          pin.className = "pf-phase-pin"
          pin.textContent = phaseLabel(phase.id)
          pin.setAttribute("aria-label", phase.name)
          pin.addEventListener("mouseenter", () => {
            pinned = false
            showCard(phase.center[0], phase.center[1], buildSimpleCard(phase.name, "Zoom in to see plots"), false)
          })
          pin.addEventListener("mouseleave", scheduleHide)
          pin.addEventListener("click", (event) => {
            event.preventDefault()
            event.stopPropagation()
            map.panTo({ lat: phase.center[1], lng: phase.center[0] })
            map.setZoom(13.5)
          })
          const overlay = placePin(pin, phase.center[0], phase.center[1], "center")
          phaseMarkers.push(Object.assign(overlay, { element: pin }))
        }

        const dynamic = []
        const dropDynamic = () => {
          closeCard()
          for (const marker of dynamic) marker.setMap(null)
          dynamic.length = 0
        }

        const addPlotMarker = (plot, selectedPin) => {
          const hit = document.createElement("div")
          hit.className = selectedPin ? "pf-map-hit pf-map-hit-pin" : "pf-map-hit"
          hit.setAttribute("aria-label", `Plot ${plot.plotNumber}, ${plot.area}`)
          if (selectedPin) {
            hit.innerHTML = `<svg class="pf-location-pin" viewBox="0 0 24 36" aria-hidden="true">
              <path fill="currentColor" d="M12 0C5.37 0 0 5.37 0 12c0 8.4 12 24 12 24s12-15.6 12-24C24 5.37 18.63 0 12 0z"/>
              <circle cx="12" cy="11.5" r="4.2" fill="#fff"/>
            </svg>`
          } else {
            const dot = document.createElement("div")
            dot.className = "pf-map-pin"
            hit.appendChild(dot)
          }
          hit.addEventListener("mouseenter", () => {
            pinned = false
            showCard(plot.longitude, plot.latitude, buildPlotCard(plot), false)
          })
          hit.addEventListener("mouseleave", scheduleHide)
          hit.addEventListener("click", (event) => {
            event.preventDefault()
            event.stopPropagation()
            showCard(plot.longitude, plot.latitude, buildPlotCard(plot), true)
          })
          dynamic.push(placePin(hit, plot.longitude, plot.latitude, selectedPin ? "bottom" : "center"))
        }

        let requestToken = 0
        let controller = null
        let timer = 0
        let lastKey = ""

        const applyViewport = (plots) => {
          dropDynamic()
          const current = selectedRef.current
          if (current && !showNearbyRef.current) {
            addPlotMarker(current, true)
            return
          }
          const seen = new Set()
          for (const plot of plots) {
            seen.add(plot.plot_id)
            addPlotMarker(
              {
                plotId: plot.plot_id,
                area: plot.area,
                block: plot.block,
                plotNumber: plot.plot_number,
                size: plot.size,
                latitude: plot.latitude,
                longitude: plot.longitude,
              },
              current?.plotId === plot.plot_id
            )
          }
          if (current && !seen.has(current.plotId)) addPlotMarker(current, true)
        }

        const refresh = () => {
          const zoom = map.getZoom() ?? MAP_OVERVIEW_ZOOM
          const overview = zoom < MAP_AREA_ZOOM
          for (const marker of phaseMarkers) {
            marker.element.style.display = overview ? "" : "none"
          }
          const box = map.getBounds()
          if (!box) return
          const west = box.getSouthWest().lng()
          const south = box.getSouthWest().lat()
          const east = box.getNorthEast().lng()
          const north = box.getNorthEast().lat()
          const kind = listingRef.current
          if (selectedRef.current && !showNearbyRef.current) {
            applyViewport([])
            return
          }
          const key = `${kind || "all"}:${overview ? "overview" : "plots"}:${west.toFixed(3)}:${south.toFixed(3)}:${east.toFixed(3)}:${north.toFixed(3)}`
          if (key === lastKey) return
          controller?.abort()
          const next = new AbortController()
          controller = next
          const token = ++requestToken
          fetchPlotMapMarkers(
            { west, south, east, north, zoom, listing: listingKind(kind) },
            next.signal
          )
            .then((data) => {
              if (next.signal.aborted || token !== requestToken) return
              lastKey = key
              applyViewport(Array.isArray(data?.plots) ? data.plots : [])
            })
            .catch((reason) => {
              if (reason instanceof DOMException && reason.name === "AbortError") return
            })
        }

        const schedule = () => {
          window.clearTimeout(timer)
          timer = window.setTimeout(refresh, 280)
        }
        syncRef.current = () => {
          lastKey = ""
          refresh()
        }
        map.addListener("idle", schedule)

        if (!selectedRef.current && !focusAreaRef.current) {
          map.fitBounds(bounds, 48)
        }
        schedule()
        if (!cancelled) setReady(true)

        release = () => {
          window.clearTimeout(timer)
          window.clearTimeout(hideTimer)
          controller?.abort()
          dropDynamic()
          for (const marker of phaseMarkers) marker.setMap(null)
          maps.event.clearInstanceListeners(map)
          mapRef.current = null
        }
      } catch {
        if (!cancelled) {
          setFailed(true)
          unavailableRef.current?.()
        }
      }
    }, 40)

    return () => {
      cancelled = true
      window.clearInterval(wait)
      release()
      window.gm_authFailure = previousAuth
      mapRef.current = null
    }
  }, [])

  const selectedKey = selected ? `${selected.plotId}:${selected.latitude}:${selected.longitude}` : ""

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    const current = selectedRef.current
    if (current) {
      map.setOptions({
        center: { lat: current.latitude, lng: current.longitude },
        zoom: MAP_CLOSE_ZOOM,
        mapTypeId: satellite ? "hybrid" : "roadmap",
      })
      return
    }
    if (focusPoint?.latitude != null && focusPoint?.longitude != null) {
      map.setOptions({
        center: { lat: Number(focusPoint.latitude), lng: Number(focusPoint.longitude) },
        zoom: MAP_BLOCK_ZOOM,
        mapTypeId: satellite ? "hybrid" : "roadmap",
      })
      return
    }
    if (focusArea) {
      const [lng, lat] = centerForArea(focusArea)
      map.setOptions({
        center: { lat, lng },
        zoom: MAP_OVERVIEW_ZOOM,
        mapTypeId: satellite ? "hybrid" : "roadmap",
      })
    }
  }, [focusArea, focusPoint, ready, satellite, selectedKey])

  useEffect(() => {
    if (ready) syncRef.current()
  }, [ready, selectedKey])

  useEffect(() => {
    mapRef.current?.setMapTypeId(satellite ? "hybrid" : "roadmap")
  }, [satellite, ready])

  const skipListingRefresh = useRef(true)
  useEffect(() => {
    if (skipListingRefresh.current) {
      skipListingRefresh.current = false
      return
    }
    if (ready) syncRef.current()
  }, [listing, ready])

  const skipNearbyRefresh = useRef(true)
  useEffect(() => {
    if (skipNearbyRefresh.current) {
      skipNearbyRefresh.current = false
      return
    }
    if (ready) syncRef.current()
  }, [ready, showNearby])

  return (
    <div className={`isolate h-full w-full ${className}`}>
      <div ref={containerRef} className="h-full w-full" aria-label="Plot map" />
      {failed ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-800 px-6 text-center text-sm text-gray-200">
          Google Maps could not be loaded. Allow this site on the Maps API key, then reload.
        </div>
      ) : null}
      <button
        type="button"
        className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-900 shadow"
        onClick={() => setSatellite((value) => !value)}>
        <Layers className="size-3.5" aria-hidden />
        {satellite ? "Map" : "Satellite"}
      </button>
    </div>
  )
}
