"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, ChevronLeft, ChevronRight, Home } from "lucide-react"
import PropertyCard from "@/components/realtormfi/PropertyCard"
import { fetchFilters, fetchHouses, sizeName } from "@/utils/realtormfiApi"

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
    <div className="w-[82vw] max-w-[320px] shrink-0 animate-pulse overflow-hidden rounded-2xl bg-white/5 sm:w-[300px]">
      <div className="aspect-[4/3] bg-white/10" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-2/3 rounded bg-white/10" />
        <div className="h-3 w-1/2 rounded bg-white/10" />
        <div className="h-3 w-3/4 rounded bg-white/10" />
      </div>
    </div>
  )
}

export default function FeaturedHouses() {
  const sectionRef = useRef(null)
  const scroller = useRef(null)
  const [visible, setVisible] = useState(false)
  const [tabs, setTabs] = useState([])
  const [total, setTotal] = useState(null)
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
    `shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
      active ? "bg-[#f7b928] text-[#071018]" : "bg-white/5 text-white/80 ring-1 ring-white/10 hover:bg-white/10 hover:text-white"
    }`

  return (
    <section id="houses" ref={sectionRef} className="relative px-4 py-16 sm:px-6 sm:py-24" aria-labelledby="houses-title">
      <div className="mx-auto w-full max-w-6xl">
        <motion.div variants={reveal} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#f7b928]">Houses for sale</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="houses-title" className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                Latest houses in DHA Lahore
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
                Hand-picked listings, updated daily.
                {total ? ` ${total} houses available now.` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByPage(-1)}
                disabled={edges.start}
                aria-label="Previous houses"
                className="hidden h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:bg-white/20 disabled:cursor-default disabled:opacity-30 md:flex">
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={() => scrollByPage(1)}
                disabled={edges.end}
                aria-label="More houses"
                className="hidden h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:bg-white/20 disabled:cursor-default disabled:opacity-30 md:flex">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          {tabs.length > 1 && (
            <div
              className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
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
                  {sizeName(t.size_label, t.size_marla)}
                </button>
              ))}
            </div>
          )}

          <div
            ref={scroller}
            onScroll={updateEdges}
            className="-mx-4 mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain scroll-smooth px-4 pb-6 pt-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
            aria-label="Houses for sale, scroll sideways for more">
            {error ? (
              <div className="w-full rounded-2xl bg-white/5 p-8 text-center text-sm text-white/70 ring-1 ring-white/10">
                Houses couldn&apos;t be loaded right now.{" "}
                <Link href={viewAllHref} className="font-semibold text-[#f7b928] hover:underline">
                  See all houses
                </Link>
              </div>
            ) : houses === null ? (
              [0, 1, 2, 3].map((i) => <CardSkeleton key={i} />)
            ) : houses.length === 0 ? (
              <div className="w-full rounded-2xl bg-white/5 p-8 text-center text-sm text-white/70 ring-1 ring-white/10">
                <Home className="mx-auto mb-2 text-white/40" size={28} />
                No houses listed in this size right now.
              </div>
            ) : (
              <>
                {houses.map((house) => (
                  <div key={house.house_id} className="w-[82vw] max-w-[320px] shrink-0 snap-start sm:w-[300px]">
                    <PropertyCard house={house} />
                  </div>
                ))}
                <Link
                  href={viewAllHref}
                  className="flex w-[60vw] max-w-[220px] shrink-0 snap-start flex-col items-center justify-center gap-3 rounded-2xl bg-white/[0.04] text-center ring-1 ring-white/10 transition hover:bg-white/[0.08] sm:w-[220px]">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f7b928] text-[#071018]">
                    <ArrowRight size={22} />
                  </span>
                  <span className="text-sm font-semibold">View all houses</span>
                </Link>
              </>
            )}
          </div>

          <Link
            href={viewAllHref}
            className="mt-2 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#071018] transition hover:bg-[#f7b928]">
            View all houses <ArrowRight size={16} />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
