"use client"

import { useEffect, useRef, useState } from "react"
import { AlertTriangle, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import {
  fetchPlotMapAreas,
  fetchPlotMapBlocks,
  fetchPlotMapDetail,
  fetchPlotMapPlots,
} from "@/utils/plotMapApi"
import GooglePlotMap from "./GooglePlotMap"

function errorMessage(error) {
  return error instanceof Error ? error.message : "Something went wrong."
}

function plotLabel(plot) {
  return [`Plot ${plot.plot_number}`, plot.size, plot.features].filter(Boolean).join(" · ")
}

function safeReturnPath(value) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("://")) {
    return ""
  }
  return value
}

export default function PlotFinder({ plotId: requestedPlotId, listing, returnTo }) {
  const menuRef = useRef(null)
  const [areas, setAreas] = useState([])
  const [blocks, setBlocks] = useState([])
  const [page, setPage] = useState(null)
  const [detail, setDetail] = useState(null)
  const [area, setArea] = useState("")
  const [block, setBlock] = useState("")
  const [plotSearch, setPlotSearch] = useState("")
  const [plotQuery, setPlotQuery] = useState("")
  const [plotMenuOpen, setPlotMenuOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [loadingAreas, setLoadingAreas] = useState(true)
  const [loadingBlocks, setLoadingBlocks] = useState(false)
  const [loadingPlots, setLoadingPlots] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [error, setError] = useState(null)
  const [showNearby, setShowNearby] = useState(false)
  const backHref = safeReturnPath(returnTo)

  useEffect(() => {
    const plotId = requestedPlotId ? Number(requestedPlotId) : NaN
    if (!Number.isFinite(plotId) || plotId <= 0) return
    let cancelled = false
    setLoadingDetail(true)
    fetchPlotMapDetail(plotId)
      .then((data) => {
        if (cancelled) return
        setDetail(data.plot)
        setArea(data.plot.area)
        setBlock(data.plot.block)
      })
      .catch((reason) => {
        if (cancelled) return
        setError(errorMessage(reason))
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false)
      })
    return () => {
      cancelled = true
    }
  }, [requestedPlotId])

  useEffect(() => {
    const controller = new AbortController()
    setLoadingAreas(true)
    fetchPlotMapAreas("", controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setAreas(data.areas || [])
        setError(null)
      })
      .catch((reason) => {
        if (controller.signal.aborted || reason?.name === "AbortError") return
        setError(errorMessage(reason))
      })
      .finally(() => setLoadingAreas(false))
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!area) {
      setBlocks([])
      return
    }
    const controller = new AbortController()
    setLoadingBlocks(true)
    fetchPlotMapBlocks(area, "", controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setBlocks(data.blocks || [])
      })
      .catch((reason) => {
        if (controller.signal.aborted || reason?.name === "AbortError") return
        setError(errorMessage(reason))
      })
      .finally(() => setLoadingBlocks(false))
    return () => controller.abort()
  }, [area])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPlotQuery(plotSearch.trim())
      setCurrentPage(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [plotSearch])

  useEffect(() => {
    if (!area || !block) {
      setPage(null)
      return
    }
    const controller = new AbortController()
    setLoadingPlots(true)
    fetchPlotMapPlots(
      { area, block, search: plotQuery, page: currentPage, limit: 20 },
      controller.signal
    )
      .then((data) => {
        if (controller.signal.aborted) return
        setPage(data.plots_page)
      })
      .catch((reason) => {
        if (controller.signal.aborted || reason?.name === "AbortError") return
        setError(errorMessage(reason))
      })
      .finally(() => setLoadingPlots(false))
    return () => controller.abort()
  }, [area, block, currentPage, plotQuery])

  useEffect(() => {
    if (!plotMenuOpen) return
    const onDown = (event) => {
      if (!menuRef.current?.contains(event.target)) setPlotMenuOpen(false)
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [plotMenuOpen])

  function selectArea(value) {
    setArea(value)
    setBlock("")
    setPlotSearch("")
    setPlotQuery("")
    setPage(null)
    setDetail(null)
    setCurrentPage(1)
    setPlotMenuOpen(false)
  }

  function selectBlock(value) {
    setBlock(value)
    setPlotSearch("")
    setPlotQuery("")
    setDetail(null)
    setCurrentPage(1)
  }

  async function selectPlot(plot) {
    setLoadingDetail(true)
    setError(null)
    try {
      const data = await fetchPlotMapDetail(plot.plot_id)
      setDetail(data.plot)
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setLoadingDetail(false)
    }
  }

  const selected =
    detail?.plot_id != null && detail.latitude != null && detail.longitude != null
      ? {
          plotId: detail.plot_id,
          latitude: Number(detail.latitude),
          longitude: Number(detail.longitude),
          area: detail.area || "",
          block: detail.block || "",
          plotNumber: detail.plot_number,
          size: detail.size,
        }
      : null

  const fieldClass =
    "w-full h-11 px-3 bg-gray-800 border border-gray-600 rounded-md text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#33a137] disabled:opacity-50"

  return (
    <div className="min-h-screen bg-gray-900 pt-20 pb-10 px-3">
      <div className="max-w-7xl mx-auto">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-[#f7b928]">Plot lookup</p>
            <h1 className="text-xl font-semibold text-white">Find a plot on the map</h1>
            <p className="mt-1 text-sm text-gray-300">
              Choose an area and block, then search by plot number.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {backHref ? (
              <button
                type="button"
                onClick={() => {
                  window.location.href = backHref
                }}
                className="inline-flex h-11 items-center gap-1 rounded-md border border-gray-600 px-3 text-sm text-white hover:bg-gray-800">
                <ChevronLeft size={16} /> Back
              </button>
            ) : null}
            <button
              type="button"
              role="switch"
              aria-checked={showNearby}
              onClick={() => setShowNearby((value) => !value)}
              className="inline-flex h-11 items-center gap-2 rounded-md border border-gray-600 bg-gray-800 px-3 text-sm text-white">
              Nearby plots
              <span
                className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                  showNearby ? "bg-[#33a137]" : "bg-gray-600"
                }`}>
                <span
                  className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${
                    showNearby ? "left-4" : "left-0.5"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {error ? (
          <div role="alert" className="mb-4 rounded-md border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <div className="rounded-lg bg-gray-800 p-4 shadow-sm md:p-5">
          <div className="grid gap-4 md:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-300">Area</span>
              <select
                className={fieldClass}
                value={area}
                disabled={loadingAreas || areas.length === 0}
                onChange={(event) => selectArea(event.target.value)}>
                <option value="">{loadingAreas ? "Loading areas…" : "Select an area"}</option>
                {areas.map((item) => (
                  <option key={item.area} value={item.area}>
                    {item.area}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-medium text-gray-300">Block</span>
              <select
                className={fieldClass}
                value={block}
                disabled={!area || loadingBlocks || blocks.length === 0}
                onChange={(event) => selectBlock(event.target.value)}>
                <option value="">{loadingBlocks ? "Loading blocks…" : "Select a block"}</option>
                {blocks.map((item) => (
                  <option key={item.block} value={item.block}>
                    {item.block}
                  </option>
                ))}
              </select>
            </label>

            <div className="relative" ref={menuRef}>
              <span className="mb-1 block text-xs font-medium text-gray-300">Plot number</span>
              <button
                type="button"
                disabled={!block}
                onClick={() => setPlotMenuOpen((open) => !open)}
                className={`${fieldClass} flex items-center justify-between text-left disabled:cursor-not-allowed`}>
                <span className="truncate">
                  {detail ? plotLabel(detail) : block ? "Select a plot number" : "Choose a block first"}
                </span>
                <ChevronDown size={16} className="shrink-0 text-gray-400" />
              </button>
              {plotMenuOpen ? (
                <div className="absolute z-30 mt-1 w-full rounded-md border border-gray-600 bg-gray-900 p-2 shadow-xl">
                  <input
                    aria-label="Search plot number"
                    placeholder="Search plot number"
                    value={plotSearch}
                    onChange={(event) => setPlotSearch(event.target.value)}
                    autoFocus
                    className="w-full rounded-md border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#33a137]"
                  />
                  <div className="mt-2 max-h-72 overflow-y-auto">
                    {loadingPlots ? (
                      <p className="px-2 py-6 text-center text-sm text-gray-400">Loading plots…</p>
                    ) : page?.plots?.length ? (
                      page.plots.map((plot) => (
                        <button
                          key={plot.plot_id}
                          type="button"
                          className="flex w-full flex-col rounded px-2 py-2 text-left hover:bg-gray-800"
                          onClick={() => {
                            setPlotMenuOpen(false)
                            void selectPlot(plot)
                          }}>
                          <span className="text-sm font-medium text-white">{plotLabel(plot)}</span>
                          {plot.same_number_count > 1 ? (
                            <span className="text-xs text-gray-400">
                              {plot.same_number_count} records share this number
                            </span>
                          ) : null}
                        </button>
                      ))
                    ) : (
                      <p className="px-2 py-6 text-center text-sm text-gray-400">
                        No plots match this number.
                      </p>
                    )}
                  </div>
                  {page && page.metadata?.total_pages > 1 ? (
                    <div className="mt-2 flex items-center justify-between border-t border-gray-700 pt-2">
                      <button
                        type="button"
                        disabled={page.metadata.current_page <= 1}
                        onClick={() => setCurrentPage((value) => Math.max(1, value - 1))}
                        className="inline-flex items-center text-xs text-gray-200 disabled:opacity-40">
                        <ChevronLeft size={14} /> Previous
                      </button>
                      <span className="text-xs text-gray-400">
                        {page.metadata.current_page} / {page.metadata.total_pages}
                      </span>
                      <button
                        type="button"
                        disabled={!page.metadata.has_more}
                        onClick={() => setCurrentPage((value) => value + 1)}
                        className="inline-flex items-center text-xs text-gray-200 disabled:opacity-40">
                        Next <ChevronRight size={14} />
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>

          {loadingDetail ? (
            <p className="mt-4 text-sm text-gray-300">Loading plot details…</p>
          ) : detail?.is_approximate_location ? (
            <div className="mt-4 flex gap-3 rounded-md border border-amber-700 bg-amber-950/40 p-3 text-sm text-amber-100">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p>
                Approximate location, shared by {detail.coord_shared_count ?? "multiple"} plots.
                Use the marker as a guide, not a boundary survey.
              </p>
            </div>
          ) : null}

          {!loadingAreas && areas.length === 0 && !error ? (
            <p className="mt-4 text-sm text-gray-300">
              No plot-map data is available yet.
            </p>
          ) : (
            <GooglePlotMap
              className="mt-4 h-[70vh] min-h-[420px] w-full overflow-hidden rounded-lg border border-gray-700"
              selected={selected}
              focusArea={selected ? undefined : area || undefined}
              listing={listing}
              showNearby={showNearby}
            />
          )}
        </div>
      </div>
    </div>
  )
}
