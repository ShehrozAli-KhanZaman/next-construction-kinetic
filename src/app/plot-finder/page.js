"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import PlotFinder from "@/components/plotFinder/PlotFinder"

function PlotFinderScreen() {
  const params = useSearchParams()
  const listing = params.get("listing") || ""
  return (
    <PlotFinder
      plotId={params.get("plot_id") || ""}
      listing={listing === "property" || listing === "classified" || listing === "house" ? listing : ""}
      returnTo={params.get("from") || ""}
    />
  )
}

export default function PlotFinderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-900">
          <div className="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-[#33a137]" />
        </div>
      }>
      <PlotFinderScreen />
    </Suspense>
  )
}
