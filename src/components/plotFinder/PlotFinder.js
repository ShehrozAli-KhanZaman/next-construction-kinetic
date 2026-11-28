"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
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
  const router = useRouter()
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
  const [blockFocus, setBlockFocus] = useState(null)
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
    setBlockFocus(null)
    setPlotSearch("")
    setPlotQuery("")
    setPage(null)
    setDetail(null)
    setCurrentPage(1)
    setPlotMenuOpen(false)
  }

  useEffect(() => {
    if (!area || !block) return
    const controller = new AbortController()
    fetchPlotMapPlots({ area, block, page: 1, limit: 20 }, controller.signal)
      .then(async (data) => {
        if (controller.signal.aborted) return
        const plots = data.plots_page?.plots || []
        const target = plots.find((plot) => plot.has_location) || plots[0]
        if (!target) return
        const detailData = await fetchPlotMapDetail(target.plot_id, controller.signal)
        if (controller.signal.aborted) return
        const plot = detailData.plot
        if (plot?.latitude == null || plot?.longitude == null) return
        setBlockFocus({
          latitude: Number(plot.latitude),
          longitude: Number(plot.longitude),
        })
      })
      .catch((reason) => {
        if (controller.signal.aborted || reason?.name === "AbortError") return
      })
    return () => controller.abort()
  }, [area, block])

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
    "h-10 w-full appearance-none rounded-xl border border-white/15 bg-[#1c2838] px-3 pr-9 text-sm text-white outline-none transition focus:border-[#33a137] focus:ring-2 focus:ring-[#33a137]/70 disabled:cursor-not-allowed disabled:opacity-50 sm:h-11"

  function goBack() {
    if (backHref) {
      window.location.href = backHref
      return
    }
    if (window.history.length > 1) {
      router.back()
      return
    }
    router.push("/")
  }

  return (
    <div className="fixed inset-0 z-40 bg-gray-900">
      <GooglePlotMap
        className="absolute inset-0 h-full w-full"
        selected={selected}
        focusArea={selected || blockFocus ? undefined : area || undefined}
        focusPoint={selected ? null : blockFocus}
        listing={listing}
        showNearby={showNearby}
      />

      <div className="pointer-events-none absolute inset-x-2 top-2 z-30 flex flex-col gap-2 sm:inset-x-auto sm:left-4 sm:top-4 sm:w-[340px]">
        <div className="pointer-events-auto rounded-2xl border border-white/15 bg-[#0e1628]/92 p-2 shadow-[0_16px_40px_rgba(0,0,0,0.35)] backdrop-blur-md sm:p-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-full border border-white/15 bg-[#1c2838] px-2 text-xs text-white hover:bg-[#243246] sm:h-9 sm:px-3 sm:text-sm">
              <ChevronLeft size={15} /> 
            </button>
            <Link href="/" className="inline-flex min-w-0 shrink" aria-label="Realtor MFI home">
              <Image
                src="/images/Logo/RealtorMfiNew.png"
                alt="Realtor MFI"
                width={168}
                height={44}
                priority
                className="h-8 w-auto sm:h-9"
              />
            </Link>
            {detail ? (
              <button
                type="button"
                role="switch"
                aria-checked={showNearby}
                aria-label="Nearby plots"
                onClick={() => setShowNearby((value) => !value)}
                className="ml-auto inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-[#1c2838] px-1.5 text-[10px] text-white sm:h-9 sm:gap-2 sm:px-2.5 sm:text-xs">
                <span className="max-w-[52px] leading-none sm:max-w-none">Nearby</span>
                <span
                  className={`relative h-4 w-7 shrink-0 rounded-full transition-colors sm:h-5 sm:w-9 ${
                    showNearby ? "bg-[#33a137]" : "bg-white/25"
                  }`}>
                  <span
                    className={`absolute top-0.5 size-3 rounded-full bg-white shadow transition-all sm:size-4 ${
                      showNearby ? "left-3.5 sm:left-4" : "left-0.5"
                    }`}
                  />
                </span>
              </button>
            ) : null}
          </div>

          <div className="mt-2 flex flex-wrap items-end gap-2 sm:mt-3 sm:flex-col sm:items-stretch">
            <label className="min-w-[46%] flex-1 sm:w-full">
              <span className="relative block">
                <select
                  aria-label="Area"
                  className={fieldClass}
                  value={area}
                  disabled={loadingAreas || areas.length === 0}
                  onChange={(event) => selectArea(event.target.value)}>
                  <option value="" className="text-black">
                    {loadingAreas ? "Loading areas…" : "Select an area"}
                  </option>
                  {areas.map((item) => (
                    <option key={item.area} value={item.area} className="text-black">
                      {item.area}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/70" />
              </span>
            </label>

            <label className="min-w-[46%] flex-1 sm:w-full">
              <span className="relative block">
                <select
                  aria-label="Block"
                  className={fieldClass}
                  value={block}
                  disabled={!area || loadingBlocks || blocks.length === 0}
                  onChange={(event) => selectBlock(event.target.value)}>
                  <option value="" className="text-black">
                    {loadingBlocks ? "Loading blocks…" : "Select a block"}
                  </option>
                  {blocks.map((item) => (
                    <option key={item.block} value={item.block} className="text-black">
                      {item.block}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/70" />
              </span>
            </label>

            <div className="relative min-w-full flex-1 sm:w-full" ref={menuRef}>
              <button
                type="button"
                disabled={!block}
                onClick={() => setPlotMenuOpen((open) => !open)}
                className={`${fieldClass} flex items-center justify-between text-left disabled:cursor-not-allowed`}>
                <span className="truncate">
                  {detail ? plotLabel(detail) : block ? "Select a plot number" : "Choose a block first"}
                </span>
                <ChevronDown size={16} className="shrink-0 text-white/70" />
              </button>
              {plotMenuOpen ? (
                <div className="absolute z-50 mt-1 w-full rounded-xl border border-white/15 bg-[#0b1220]/95 p-2 shadow-xl backdrop-blur-md">
                  <input
                    aria-label="Search plot number"
                    placeholder="Search plot number"
                    value={plotSearch}
                    onChange={(event) => setPlotSearch(event.target.value)}
                    autoFocus
                    className="w-full rounded-lg border border-white/15 bg-[#1c2838] px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-[#33a137]"
                  />
                  <div className="mt-2 max-h-72 overflow-y-auto">
                    {loadingPlots ? (
                      <p className="px-2 py-6 text-center text-sm text-white/60">Loading plots…</p>
                    ) : page?.plots?.length ? (
                      page.plots.map((plot) => (
                        <button
                          key={plot.plot_id}
                          type="button"
                          className="flex w-full flex-col rounded-lg px-2 py-2 text-left hover:bg-white/10"
                          onClick={() => {
                            setPlotMenuOpen(false)
                            void selectPlot(plot)
                          }}>
                          <span className="text-sm font-medium text-white">{plotLabel(plot)}</span>
                          {plot.same_number_count > 1 ? (
                            <span className="text-xs text-white/55">
                              {plot.same_number_count} records share this number
                            </span>
                          ) : null}
                        </button>
                      ))
                    ) : (
                      <p className="px-2 py-6 text-center text-sm text-white/60">
                        No plots match this number.
                      </p>
                    )}
                  </div>
                  {page && page.metadata?.total_pages > 1 ? (
                    <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2">
                      <button
                        type="button"
                        disabled={page.metadata.current_page <= 1}
                        onClick={() => setCurrentPage((value) => Math.max(1, value - 1))}
                        className="inline-flex items-center text-xs text-white disabled:opacity-40">
                        <ChevronLeft size={14} /> Previous
                      </button>
                      <span className="text-xs text-white/55">
                        {page.metadata.current_page} / {page.metadata.total_pages}
                      </span>
                      <button
                        type="button"
                        disabled={!page.metadata.has_more}
                        onClick={() => setCurrentPage((value) => value + 1)}
                        className="inline-flex items-center text-xs text-white disabled:opacity-40">
                        Next <ChevronRight size={14} />
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {error ? (
          <div role="alert" className="pointer-events-auto rounded-xl border border-red-800 bg-red-950/85 px-3 py-2 text-sm text-red-100">
            {error}
          </div>
        ) : null}
        {loadingDetail ? (
          <p className="pointer-events-none text-sm text-white drop-shadow">Loading plot details…</p>
        ) : detail?.is_approximate_location ? (
          <div className="pointer-events-auto flex gap-2 rounded-xl border border-amber-700 bg-amber-950/85 p-2 text-sm text-amber-100">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p>
              Approximate location, shared by {detail.coord_shared_count ?? "multiple"} plots.
            </p>
          </div>
        ) : null}
        {!loadingAreas && areas.length === 0 && !error ? (
          <p className="pointer-events-none text-sm text-white drop-shadow">
            No plot-map data is available yet.
          </p>
        ) : null}
      </div>
    </div>
  )
}
