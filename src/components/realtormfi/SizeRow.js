"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import PropertyCard from "./PropertyCard"
import { fetchHouses } from "@/utils/realtormfiApi"

// One horizontally scrolling row of houses of a single size. Starts with the cards the
// /sections call returned and loads the next page when the user scrolls near the end.
export default function SizeRow({ section, filters, perPage, manageable = false }) {
  const scroller = useRef(null)
  const sentinel = useRef(null)
  const [houses, setHouses] = useState(section.houses)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState(null)
  const [edges, setEdges] = useState({ start: true, end: false })
  const hasMore = houses.length < section.total

  useEffect(() => {
    setHouses(section.houses)
    setPage(1)
    setLoadError(null)
  }, [section])

  const updateEdges = useCallback(() => {
    const el = scroller.current
    if (!el) return
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }, [])

  useEffect(() => {
    updateEdges()
    const el = scroller.current
    if (!el) return
    const observer = new ResizeObserver(updateEdges)
    observer.observe(el)
    return () => observer.disconnect()
  }, [houses, updateEdges])

  const loadMore = useCallback(async () => {
    if (loading || !hasMore || loadError) return
    setLoading(true)
    try {
      const data = await fetchHouses({ ...filters, size: section.size_label, page: page + 1, per_page: perPage })
      setHouses((prev) => {
        const seen = new Set(prev.map((h) => h.house_id))
        return [...prev, ...data.houses.filter((h) => !seen.has(h.house_id))]
      })
      setPage((p) => p + 1)
    } catch (error) {
      setLoadError(error.message)
    } finally {
      setLoading(false)
    }
  }, [loading, hasMore, loadError, filters, section.size_label, page, perPage])

  useEffect(() => {
    const target = sentinel.current
    if (!target || !hasMore) return
    const observer = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && loadMore(),
      { root: scroller.current, rootMargin: "0px 600px 0px 0px" }
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [hasMore, loadMore])

  const scrollByPage = (direction) => {
    const el = scroller.current
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" })
  }

  const headingId = `size-${section.size_label.replace(/\s+/g, "-").toLowerCase()}`

  return (
    <section aria-labelledby={headingId} id={headingId} className="scroll-mt-28">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="h-9 w-1.5 rounded-full bg-gradient-to-b from-amber-300 to-amber-500" />
          <div>
            <h2 id={headingId + "-title"} className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {section.size_label}
            </h2>
            <p className="text-sm text-slate-400">
              {section.total} {section.total === 1 ? "house" : "houses"} available
            </p>
          </div>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            disabled={edges.start}
            aria-label={`Previous ${section.size_label} houses`}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:bg-white/20 disabled:cursor-default disabled:opacity-30">
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={() => scrollByPage(1)}
            disabled={edges.end && !hasMore}
            aria-label={`More ${section.size_label} houses`}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:bg-white/20 disabled:cursor-default disabled:opacity-30">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div
        ref={scroller}
        onScroll={updateEdges}
        className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain scroll-smooth px-4 pb-6 pt-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
        tabIndex={0}
        aria-label={`${section.size_label} houses, scroll sideways for more`}>
        {houses.map((house) => (
          <div key={house.house_id} className="w-[82vw] max-w-[340px] shrink-0 snap-start sm:w-[320px] lg:w-[340px]">
            <PropertyCard house={house} manageHref={manageable ? `/realtormfi-admin?house=${house.house_id}` : undefined} />
          </div>
        ))}
        {hasMore && (
          <div ref={sentinel} className="flex w-40 shrink-0 snap-start items-center justify-center">
            {loadError ? (
              <button
                type="button"
                onClick={() => setLoadError(null)}
                className="rounded-full bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/20">
                Retry
              </button>
            ) : (
              <Loader2 className="animate-spin text-slate-400" size={28} />
            )}
          </div>
        )}
      </div>
    </section>
  )
}
