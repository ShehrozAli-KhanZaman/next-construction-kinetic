"use client"

import { useEffect, useRef, useState } from "react"
import { ExternalLink, Loader2, MapPin, ShieldCheck } from "lucide-react"
import { fetchLocation } from "@/utils/realtormfiApi"

// Approximate location of a house: its DHA block as a soft circle on a Google map. The exact
// plot is never shown (house numbers are private; the agent shares the address). Google Maps
// is only loaded once the card scrolls into view.

const SCRIPT_ID = "realtor-google-maps" // same id as the plot finder, so the script loads once
const CALLBACK = "__realtorGoogleMapsReady"

// Muted navy map style: calm enough for the dark page, roads and labels still easy to read.
const MAP_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#1f3150" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#a9bbd6" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#162540" }] },
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#3b5176" }] },
  { featureType: "landscape.man_made", elementType: "geometry", stylers: [{ color: "#24375a" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "poi.park", stylers: [{ visibility: "on" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#24473f" }] },
  { featureType: "poi.park", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#33496f" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#1a2a47" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#52678c" }] },
  { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#16304f" }] },
]

function loadGoogleMaps(apiKey) {
  if (window.google?.maps?.Map) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const started = Date.now()
    const wait = () => {
      if (window.google?.maps?.Map) return resolve()
      if (Date.now() - started > 10000) return reject(new Error("Google Maps is unavailable"))
      window.setTimeout(wait, 60)
    }
    if (!document.getElementById(SCRIPT_ID)) {
      window[CALLBACK] = () => {}
      const script = document.createElement("script")
      script.id = SCRIPT_ID
      script.async = true
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly&callback=${CALLBACK}`
      script.onerror = () => reject(new Error("Google Maps is unavailable"))
      document.head.appendChild(script)
    }
    wait()
  })
}

function searchUrl(house) {
  const place = [house.phase, house.block, "Lahore"].filter(Boolean).join(" ")
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place || house.area || "DHA Lahore")}`
}

export default function HouseLocationMap({ house }) {
  const cardRef = useRef(null)
  const mapRef = useRef(null)
  const [visible, setVisible] = useState(false)
  const [location, setLocation] = useState(null) // null = loading
  const [mapState, setMapState] = useState("idle") // idle | loading | ready | failed
  const apiKey = (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "").trim()

  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setVisible(true), {
      rootMargin: "300px 0px",
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    const controller = new AbortController()
    fetchLocation(house.house_id, controller.signal)
      .then((data) => setLocation(data.location || { precision: "none" }))
      .catch((e) => e.name !== "AbortError" && setLocation({ precision: "none" }))
    return () => controller.abort()
  }, [visible, house.house_id])

  const hasCentre = location?.precision === "block" && location.latitude != null

  useEffect(() => {
    if (!hasCentre || !apiKey || !mapRef.current) return
    let cancelled = false
    setMapState("loading")
    loadGoogleMaps(apiKey)
      .then(() => {
        if (cancelled || !mapRef.current) return
        const { maps } = window.google
        const centre = { lat: location.latitude, lng: location.longitude }
        const map = new maps.Map(mapRef.current, {
          center: centre,
          zoom: location.radius_m > 600 ? 15 : 16,
          styles: MAP_STYLE,
          disableDefaultUI: true,
          zoomControl: true,
          fullscreenControl: true,
          gestureHandling: "cooperative",
          backgroundColor: "#1f3150",
          clickableIcons: false,
        })
        const circle = new maps.Circle({
          map,
          center: centre,
          radius: location.radius_m,
          strokeColor: "#fbbf24",
          strokeOpacity: 0.9,
          strokeWeight: 2,
          fillColor: "#fbbf24",
          fillOpacity: 0.16,
          clickable: false,
        })
        map.fitBounds(circle.getBounds(), 56)
        setMapState("ready")
      })
      .catch(() => !cancelled && setMapState("failed"))
    return () => {
      cancelled = true
    }
  }, [hasCentre, apiKey, location])

  const placeName = [house.phase, house.block].filter(Boolean).join(", ") || house.area
  const openUrl = hasCentre
    ? `https://www.google.com/maps/@${location.latitude},${location.longitude},16z`
    : searchUrl(house)
  const showMap = hasCentre && apiKey && mapState !== "failed"

  return (
    <div ref={cardRef} className="overflow-hidden rounded-3xl bg-white/[0.04] ring-1 ring-white/10">
      <div className="flex flex-wrap items-center justify-between gap-3 p-6 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">Location</h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-300">
            <MapPin size={15} className="text-amber-400" /> {placeName}
          </p>
        </div>
        <a
          href={openUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20">
          Open in Google Maps <ExternalLink size={13} />
        </a>
      </div>

      {location === null || showMap ? (
        <div className="relative mx-6 h-72 overflow-hidden rounded-2xl bg-[#1f3150] ring-1 ring-white/10 sm:h-80">
          <div ref={mapRef} className="absolute inset-0" />
          {(location === null || mapState !== "ready") && (
            <div className="absolute inset-0 flex items-center justify-center text-slate-400">
              <Loader2 className="animate-spin" size={24} />
            </div>
          )}
          {mapState === "ready" && (
            <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#0b1627]/80 px-3 py-1 text-xs font-medium text-amber-200 backdrop-blur">
              {house.block || "Area"} · approximate
            </span>
          )}
        </div>
      ) : (
        <a
          href={openUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group mx-6 flex h-40 flex-col items-center justify-center gap-2 rounded-2xl bg-[#1f3150]/60 text-center ring-1 ring-white/10 transition hover:bg-[#1f3150]">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-400/15 text-amber-300 transition group-hover:scale-110">
            <MapPin size={20} />
          </span>
          <span className="text-sm font-semibold text-white">See {placeName} on Google Maps</span>
        </a>
      )}

      <p className="flex items-start gap-2 p-6 pt-4 text-xs leading-relaxed text-slate-400">
        <ShieldCheck size={15} className="mt-px shrink-0 text-emerald-400" />
        {showMap
          ? "The circle shows the block, not the exact house. The agent shares the full address when you get in touch."
          : "The agent shares the exact address when you get in touch."}
      </p>
    </div>
  )
}
