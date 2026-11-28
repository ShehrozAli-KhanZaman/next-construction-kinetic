"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { MapPin } from "lucide-react"
import { fetchPlotMapByPlace, plotNumberText, splitListingLocation } from "@/utils/plotMapApi"

export default function ListingLocationButton({ location, plotNumber, onError }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const number = plotNumberText(plotNumber)
  const place = splitListingLocation(location == null ? "" : String(location).trim())
  if (!number || !place) {
    return <span className="text-gray-500">—</span>
  }

  async function open(event) {
    event.stopPropagation()
    event.preventDefault()
    setPending(true)
    onError?.("")
    try {
      const data = await fetchPlotMapByPlace({
        area: place.area,
        block: place.block,
        plot_number: number,
      })
      const plot = (data.plots || []).find((item) => item.latitude != null && item.longitude != null)
      if (!plot) {
        onError?.("This listing has no coordinate on the plot map.")
        return
      }
      const from = `${window.location.pathname}${window.location.search}`
      const params = new URLSearchParams({
        plot_id: String(plot.plot_id),
        listing: "property",
        from,
      })
      router.push(`/plot-finder?${params.toString()}`)
    } catch {
      onError?.("This listing has no coordinate on the plot map.")
    } finally {
      setPending(false)
    }
  }

  return (
    <button
      type="button"
      aria-label={`Show plot ${number} on the map`}
      title="Show on map"
      disabled={pending}
      onClick={(event) => {
        void open(event)
      }}
      className="inline-flex items-center justify-center gap-1 text-[#33a137] hover:text-[#f7b928] disabled:opacity-50">
      <MapPin size={15} />
      <span>{pending ? "…" : "Map"}</span>
    </button>
  )
}
