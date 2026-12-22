"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronDown, ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import PropertyCard from "./PropertyCard"
import { coverSrc, fetchHouses, sizeName } from "@/utils/realtormfiApi"

export const sizeAnchor = (section) => `size-${section.size_label.replace(/[^\w]+/g, "-").toLowerCase()}`

// One size group (e.g. "1 Kanal"). Collapsed it is just a heading bar; opened it is a
// horizontally scrolling row that starts with the cards the /sections call returned and loads
// the next page when the user scrolls near the end. Cards (and their photos) are only
// rendered while the row is open.
const TONES = {
  // Admin pages (dark background).
  dark: {
    section: "",
    bar: (open) => (open ? "bg-transparent ring-transparent" : "bg-white/[0.04] ring-white/10 hover:bg-white/[0.08] hover:ring-white/20"),
    button: (open) => (open ? "py-1" : "px-4 py-4 sm:px-5"),
    title: "text-white",
    sub: "text-slate-400",
    chevron: "text-slate-300",
    arrow: "bg-white/10 text-white ring-white/15 hover:bg-white/20",
    scroller: "-mx-4 px-4 sm:-mx-6 sm:px-6",
  },
  // Public houses page (light background, each size is a white panel).
  light: {
    section: "overflow-hidden rounded-3xl bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/80 transition hover:shadow-[0_12px_32px_-12px_rgba(15,23,42,0.18)]",
    bar: () => "ring-transparent",
    button: () => "px-4 py-4 sm:px-6 sm:py-5",
    title: "text-slate-900",
    sub: "text-slate-500",
    chevron: "text-slate-500",
    arrow: "bg-white text-slate-700 ring-slate-200 shadow-sm hover:bg-slate-50",
    scroller: "px-4 sm:px-6",
  },
}

export default function SizeRow({ section, filters, perPage, manageable = false, open = true, onToggle, tone = "dark" }) {
  const T = TONES[tone] || TONES.dark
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
  }, [houses, open, updateEdges])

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
    if (!open || !target || !hasMore) return
    const observer = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && loadMore(),
      { root: scroller.current, rootMargin: "0px 600px 0px 0px" }
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [open, hasMore, loadMore])

  const scrollByPage = (direction) => {
    const el = scroller.current
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" })
  }

  const headingId = sizeAnchor(section)
  const label = sizeName(section.size_label, section.size_marla)
  const panelId = headingId + "-houses"
  // A few real photos for the collapsed bar (houses without photos are skipped).
  const previews = tone === "light" ? section.houses.filter((h) => h.image_count > 0 && !h.cover?.is_default).slice(0, 3) : []

  return (
    <section aria-labelledby={headingId + "-title"} id={headingId} className={`scroll-mt-28 py-0 ${T.section}`}>
      <div className={`flex items-center justify-between gap-3 rounded-2xl ring-1 transition ${T.bar(open)}`}>
        <h2 id={headingId + "-title"} className="min-w-0 flex-1">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={panelId}
            className={`flex w-full items-center gap-3 text-left ${T.button(open)}`}>
            <span className={`w-1.5 shrink-0 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 ${open ? "h-9" : "h-7"}`} />
            <span className="min-w-0">
              <span className={`block font-bold tracking-tight ${T.title} ${open ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"}`}>
                {label}
                {label !== section.size_label && <span className="ml-2 text-sm font-medium text-slate-400">({section.size_label})</span>}
              </span>
              <span className={`block text-sm font-normal ${T.sub}`}>
                {section.total} {section.total === 1 ? "house" : "houses"} available
              </span>
            </span>
            {!open && previews.length > 0 && (
              <span className="ml-auto hidden -space-x-3 sm:flex" aria-hidden="true">
                {previews.map((h) => (
                  <img
                    key={h.house_id}
                    src={coverSrc(h.cover, "thumb")}
                    alt=""
                    loading="lazy"
                    className="h-11 w-11 rounded-full object-cover ring-[3px] ring-white"
                  />
                ))}
              </span>
            )}
            <ChevronDown
              size={22}
              className={`${!open && previews.length > 0 ? "ml-3 sm:ml-4" : "ml-auto"} shrink-0 ${T.chevron} transition-transform duration-300 ${open ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
        </h2>
        {open && (
          <div className={`hidden items-center gap-2 md:flex ${tone === "light" ? "pr-6" : ""}`}>
            <button
              type="button"
              onClick={() => scrollByPage(-1)}
              disabled={edges.start}
              aria-label={`Previous ${label} houses`}
              className={`flex h-10 w-10 items-center justify-center rounded-full ring-1 transition disabled:cursor-default disabled:opacity-30 ${T.arrow}`}>
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => scrollByPage(1)}
              disabled={edges.end && !hasMore}
              aria-label={`More ${label} houses`}
              className={`flex h-10 w-10 items-center justify-center rounded-full ring-1 transition disabled:cursor-default disabled:opacity-30 ${T.arrow}`}>
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      {open && (
        <div
          id={panelId}
          ref={scroller}
          onScroll={updateEdges}
          className={`mt-4 flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain scroll-smooth pb-6 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${T.scroller} ${tone === "light" ? "mt-0 scroll-px-4 sm:scroll-px-6" : ""}`}
          tabIndex={0}
          aria-label={`${label} houses, scroll sideways for more`}>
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
                  className={`rounded-full px-4 py-2 text-sm ${tone === "light" ? "bg-slate-900 text-white hover:bg-slate-700" : "bg-white/10 text-white hover:bg-white/20"}`}>
                  Retry
                </button>
              ) : (
                <Loader2 className="animate-spin text-slate-400" size={28} />
              )}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
