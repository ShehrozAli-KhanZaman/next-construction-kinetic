"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, CalendarClock, ChevronLeft, ChevronRight, Home, MapPin, Ruler } from "lucide-react"
import PropertyCard from "@/components/realtormfi/PropertyCard"
import { fetchFilters, fetchHouses, sizeName } from "@/utils/realtormfiApi"
import { CTA_BASE, Eyebrow, HOME_CONTAINER, HOME_HEADING, HOME_SECTION, LIGHT_PANEL, PANEL_PADDING, PanelGlows } from "@/components/home/homeLayout"

// Home page strip of RealtorMFI houses for sale: size tabs (largest first) and a sideways row
// of the newest listings, with houses that already have photos shown first. Data is only
// fetched once the section is about to scroll into view, so the home page loads as before.

const FETCH_COUNT = 24 // newest houses fetched per tab
const SHOW_COUNT = 10 // cards shown in the row
const MIN_HOUSES_FOR_TAB = 10 // sizes with fewer houses are reachable via "View all houses"

const reveal = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] } },
}

function CardSkeleton() {
  return (
    <div className="w-[82vw] max-w-[320px] shrink-0 animate-pulse overflow-hidden rounded-2xl bg-slate-200/70 sm:w-[300px]">
      <div className="aspect-[4/3] bg-slate-300/60" />
      {/* Same height as a real card's body (≈229px), so nothing jumps when houses arrive. */}
      <div className="h-[229px] space-y-3 p-4">
        <div className="h-4 w-2/3 rounded bg-slate-300/70" />
        <div className="h-3 w-1/2 rounded bg-slate-300/50" />
        <div className="h-3 w-3/4 rounded bg-slate-300/50" />
      </div>
    </div>
  )
}

function PillSkeleton({ width }) {
  return <span className="h-7 animate-pulse rounded-full bg-slate-200/80" style={{ width }} aria-hidden="true" />
}

function Fact({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm ring-1 ring-slate-200">
      <Icon size={14} className="text-amber-500" />
      {children}
    </span>
  )
}

export default function FeaturedHouses() {
  const sectionRef = useRef(null)
  const scroller = useRef(null)
  const [visible, setVisible] = useState(false)
  const [tabs, setTabs] = useState([])
  const [total, setTotal] = useState(null)
  const [areaCount, setAreaCount] = useState(null)
  const [size, setSize] = useState("") // "" = all sizes
  const [houses, setHouses] = useState(null)
  const [error, setError] = useState(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  // Start loading shortly before the section reaches the screen.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setVisible(true), {
      rootMargin: "400px 0px",
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    const controller = new AbortController()
    fetchFilters(controller.signal)
      .then((data) => {
        const sizes = (data.sizes || [])
          .filter((s) => s.count >= MIN_HOUSES_FOR_TAB)
          .sort((a, b) => (b.size_marla || 0) - (a.size_marla || 0))
        setTabs(sizes)
        setTotal((data.sizes || []).reduce((n, s) => n + s.count, 0))
        setAreaCount((data.areas || []).length)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [visible])

  useEffect(() => {
    if (!visible) return
    const controller = new AbortController()
    setHouses(null)
    setError(null)
    fetchHouses({ size, sort: "newest", per_page: FETCH_COUNT }, controller.signal)
      .then((data) => {
        // Stable sort: newest order kept, houses with photos first.
        const list = [...(data.houses || [])].sort((a, b) => (b.image_count > 0) - (a.image_count > 0))
        setHouses(list.slice(0, SHOW_COUNT))
        if (scroller.current) scroller.current.scrollLeft = 0
      })
      .catch((e) => e.name !== "AbortError" && setError(e.message))
    return () => controller.abort()
  }, [visible, size])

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

  const scrollByPage = (direction) => {
    const el = scroller.current
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" })
  }

  const viewAllHref = "/properties/houses"
  const tabClass = (active) =>
    `shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
      active ? "bg-slate-900 text-white shadow-md shadow-slate-900/20" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900"
    }`
  const arrowClass =
    "hidden h-11 w-11 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:cursor-default disabled:opacity-40 md:flex"

  return (
    <section id="houses" ref={sectionRef} className={HOME_SECTION} aria-labelledby="houses-title">
      {/* Warm halo so the one light panel blends into the dark page. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,rgba(247,185,40,0.09),transparent_75%)]"
      />
      <motion.div
        variants={reveal}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className={`${HOME_CONTAINER} ${LIGHT_PANEL} ${PANEL_PADDING}`}>
        <PanelGlows tone="light" />

        <div className="relative">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <Eyebrow icon={Home} tone="light">Houses for sale</Eyebrow>
              <h2 id="houses-title" className={`mt-5 ${HOME_HEADING}`}>
                Latest houses in <span className="text-[#33a137]">DHA Lahore</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Hand-picked listings from trusted agents, refreshed every morning. Pick a size to see what&apos;s available.
              </p>
              <div className="mt-5 flex min-h-7 flex-wrap gap-2">
                {total ? (
                  <>
                    <Fact icon={Home}>{total.toLocaleString()} houses</Fact>
                    {areaCount ? <Fact icon={MapPin}>{areaCount} phases &amp; blocks</Fact> : null}
                    <Fact icon={CalendarClock}>Updated daily</Fact>
                  </>
                ) : total === null && !error ? (
                  [110, 150, 120].map((w) => <PillSkeleton key={w} width={w} />)
                ) : null}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => scrollByPage(-1)} disabled={edges.start} aria-label="Previous houses" className={arrowClass}>
                <ChevronLeft size={20} />
              </button>
              <button type="button" onClick={() => scrollByPage(1)} disabled={edges.end} aria-label="More houses" className={arrowClass}>
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          {total === null && !error && (
            <div className="mt-8 flex gap-2" aria-hidden="true">
              {[92, 84, 84, 92, 84].map((w, i) => (
                <span key={i} className="h-10 animate-pulse rounded-full bg-slate-200/80" style={{ width: w }} />
              ))}
            </div>
          )}
          {tabs.length > 1 && (
            <div
              className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
              role="tablist"
              aria-label="House size">
              <button type="button" role="tab" aria-selected={size === ""} onClick={() => setSize("")} className={tabClass(size === "")}>
                All sizes
              </button>
              {tabs.map((t) => (
                <button
                  key={t.size_label}
                  type="button"
                  role="tab"
                  aria-selected={size === t.size_label}
                  onClick={() => setSize(t.size_label)}
                  className={tabClass(size === t.size_label)}>
                  <Ruler size={13} className="mr-1.5 inline -mt-0.5 opacity-60" />
                  {sizeName(t.size_label, t.size_marla)}
                </button>
              ))}
            </div>
          )}

          <div
            ref={scroller}
            onScroll={updateEdges}
            className="-mx-5 mt-6 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto overscroll-x-contain scroll-smooth px-5 pb-8 pt-2 [scrollbar-width:none] sm:-mx-10 sm:scroll-px-10 sm:px-10 lg:-mx-14 lg:scroll-px-14 lg:px-14 [&::-webkit-scrollbar]:hidden"
            aria-label="Houses for sale, scroll sideways for more">
            {error ? (
              <div className="w-full rounded-2xl bg-white p-8 text-center text-sm text-slate-600 ring-1 ring-slate-200">
                Houses couldn&apos;t be loaded right now.{" "}
                <Link href={viewAllHref} className="font-semibold text-amber-600 hover:underline">
                  See all houses
                </Link>
              </div>
            ) : houses === null ? (
              [0, 1, 2, 3].map((i) => <CardSkeleton key={i} />)
            ) : houses.length === 0 ? (
              <div className="w-full rounded-2xl bg-white p-8 text-center text-sm text-slate-600 ring-1 ring-slate-200">
                <Home className="mx-auto mb-2 text-slate-400" size={28} />
                No houses listed in this size right now.
              </div>
            ) : (
              <>
                {houses.map((house) => (
                  <div key={house.house_id} className="w-[82vw] max-w-[320px] shrink-0 snap-start sm:w-[300px]">
                    <PropertyCard house={house} className="shadow-[0_18px_40px_-18px_rgba(15,23,42,0.55)]" />
                  </div>
                ))}
                <Link
                  href={viewAllHref}
                  className="group flex w-[60vw] max-w-[220px] shrink-0 snap-start flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 text-center transition hover:border-amber-400 hover:bg-white sm:w-[220px]">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-400 text-slate-900 transition group-hover:scale-110">
                    <ArrowRight size={22} />
                  </span>
                  <span className="text-sm font-semibold text-slate-800">View all houses</span>
                  {total ? <span className="-mt-2 text-xs text-slate-500">{total.toLocaleString()} listed</span> : null}
                </Link>
              </>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-6">
            <p className="text-sm text-slate-500">Call or WhatsApp the agent directly from any listing.</p>
            <Link
              href={viewAllHref}
              className={`${CTA_BASE} bg-slate-900 text-white shadow-lg shadow-slate-900/20 hover:bg-[#33a137]`}>
              Browse all houses <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
