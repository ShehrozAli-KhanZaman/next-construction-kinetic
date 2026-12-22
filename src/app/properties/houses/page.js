"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { CalendarClock, Home, MapPin, Ruler, Search, SlidersHorizontal, X } from "lucide-react"
import SizeRow, { sizeAnchor } from "@/components/realtormfi/SizeRow"
import { fetchFilters, fetchSections, sizeName, sortSectionsLargestFirst } from "@/utils/realtormfiApi"

const PER_SECTION = 12
const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
]

function SkeletonRow() {
  return (
    <div className="animate-pulse rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
      <div className="h-7 w-40 rounded-lg bg-slate-200" />
      <div className="mt-2 h-4 w-28 rounded bg-slate-100" />
    </div>
  )
}

function Stat({ icon: Icon, value, label }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur-md sm:flex-row sm:items-center sm:gap-3 sm:px-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-400/90 text-slate-900 sm:h-10 sm:w-10 sm:rounded-xl">
        <Icon size={17} />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block text-base font-bold text-white sm:text-lg">{value}</span>
        <span className="block text-[11px] text-white/70 sm:text-xs">{label}</span>
      </span>
    </div>
  )
}

export default function HousesPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  // house_location is the parameter older links (homepage search) use for the area.
  const area = searchParams.get("area") || searchParams.get("house_location") || ""
  const q = searchParams.get("q") || ""
  const sort = searchParams.get("sort") || "newest"

  const [searchText, setSearchText] = useState(q)
  const [sections, setSections] = useState(null)
  const [filterOptions, setFilterOptions] = useState({ sizes: [], areas: [] })
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  // Size groups start collapsed; a text search opens every group that has matches.
  const [openSizes, setOpenSizes] = useState(() => new Set())

  const filters = useMemo(() => ({ area, q, sort }), [area, q, sort])

  useEffect(() => setSearchText(q), [q])

  useEffect(() => {
    const controller = new AbortController()
    fetchFilters(controller.signal)
      .then(setFilterOptions)
      .catch(() => {})
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setSections(null)
    setError(null)
    fetchSections({ ...filters, per_section: PER_SECTION }, controller.signal)
      .then((data) => {
        const sorted = sortSectionsLargestFirst(data.sections)
        setSections(sorted)
        setOpenSizes(new Set(filters.q ? sorted.map((s) => s.size_label) : []))
      })
      .catch((e) => e.name !== "AbortError" && setError(e.message))
    return () => controller.abort()
  }, [filters, reloadKey])

  const toggleSize = useCallback((label) => {
    setOpenSizes((prev) => {
      const next = new Set(prev)
      next.has(label) ? next.delete(label) : next.add(label)
      return next
    })
  }, [])

  const jumpToSize = (section) => {
    setOpenSizes((prev) => new Set(prev).add(section.size_label))
    requestAnimationFrame(() => document.getElementById(sizeAnchor(section))?.scrollIntoView({ behavior: "smooth", block: "start" }))
  }

  const setParams = (updates) => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete("house_location")
    Object.entries(updates).forEach(([key, value]) => (value ? params.set(key, value) : params.delete(key)))
    const text = params.toString()
    router.replace(text ? `${pathname}?${text}` : pathname, { scroll: false })
  }

  // Debounced search.
  useEffect(() => {
    if (searchText === q) return
    const timer = setTimeout(() => setParams({ q: searchText.trim() }), 400)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText])

  const total = sections?.reduce((sum, s) => sum + s.total, 0) ?? 0
  const hasFilters = Boolean(area || q)

  const sizeCount = filterOptions.sizes.length
  const smallest = filterOptions.sizes.reduce((m, s) => (m === null || s.size_marla < m.size_marla ? s : m), null)
  const largest = filterOptions.sizes.reduce((m, s) => (m === null || s.size_marla > m.size_marla ? s : m), null)
  const listedTotal = filterOptions.sizes.reduce((n, s) => n + s.count, 0)

  const field =
    "h-12 w-full rounded-xl bg-slate-50 text-sm text-slate-900 ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f3f5f8] pb-24 text-slate-900">
      <header className="relative isolate overflow-hidden bg-[#07111f] text-white">
        <picture>
          <source media="(max-width: 640px)" srcSet="/images/realtormfi/houses-hero-720.webp" />
          <source media="(max-width: 1280px)" srcSet="/images/realtormfi/houses-hero-1280.webp" />
          <img
            src="/images/realtormfi/houses-hero-2400.webp"
            alt=""
            fetchPriority="high"
            className="absolute inset-0 -z-10 h-full w-full object-cover object-[center_60%]"
          />
        </picture>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#07111f]/95 via-[#07111f]/75 to-[#07111f]/30" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#07111f]/80 to-transparent" />

        <div className="mx-auto max-w-7xl px-4 pb-28 pt-32 sm:px-6 sm:pb-32 sm:pt-36">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300 ring-1 ring-white/15 backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            DHA Lahore · Updated daily
          </p>
          <h1 className="mt-5 max-w-[48rem] text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Find your next{" "}
            <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 bg-clip-text text-transparent">home</span>{" "}
            in DHA Lahore
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
            Hand-picked houses from trusted agents. Browse by size, compare prices and open any house for the full photo gallery.
          </p>

          {listedTotal > 0 && (
            <div className="mt-8 grid max-w-[48rem] grid-cols-3 gap-2 sm:gap-3">
              <Stat icon={Home} value={listedTotal.toLocaleString()} label="Houses for sale" />
              <Stat
                icon={Ruler}
                value={`${sizeCount} sizes`}
                label={smallest && largest ? `${sizeName(smallest.size_label, smallest.size_marla)} to ${sizeName(largest.size_label, largest.size_marla)}` : "Every size"}
              />
              <Stat icon={MapPin} value={filterOptions.areas.length} label="DHA phases & blocks" />
            </div>
          )}
        </div>
      </header>

      <div className="relative z-10 mx-auto -mt-16 max-w-7xl px-4 sm:-mt-20 sm:px-6">
        <div className="rounded-3xl bg-white p-4 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.35)] ring-1 ring-slate-200/70 sm:p-5">
          <div className="grid gap-3 md:grid-cols-[1.6fr_1fr_auto]">
            <label className="relative flex items-center">
              <Search size={18} className="pointer-events-none absolute left-4 text-slate-400" />
              <input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search area, price or ID"
                aria-label="Search houses"
                className={`${field} pl-11 pr-10`}
              />
              {searchText && (
                <button type="button" onClick={() => setSearchText("")} className="absolute right-3 p-1 text-slate-400 hover:text-slate-700" aria-label="Clear search">
                  <X size={16} />
                </button>
              )}
            </label>
            <label className="relative flex items-center">
              <MapPin size={17} className="pointer-events-none absolute left-4 text-slate-400" />
              <select value={area} onChange={(e) => setParams({ area: e.target.value })} className={`${field} appearance-none pl-11 pr-8`} aria-label="Area">
                <option value="">All areas</option>
                {area && !filterOptions.areas.some((a) => a.area === area) && <option value={area}>{area}</option>}
                {filterOptions.areas.map((a) => (
                  <option key={a.area} value={a.area}>
                    {a.area} ({a.count})
                  </option>
                ))}
              </select>
            </label>
            <label className="relative flex items-center">
              <SlidersHorizontal size={17} className="pointer-events-none absolute left-4 text-slate-400" />
              <select
                value={sort}
                onChange={(e) => setParams({ sort: e.target.value === "newest" ? "" : e.target.value })}
                className={`${field} appearance-none pl-11 pr-8 md:w-52`}
                aria-label="Sort">
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {sections && sections.length > 1 && (
            <nav className="mt-4 flex items-center gap-2 overflow-x-auto border-t border-slate-100 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Jump to size">
              <span className="mr-1 shrink-0 text-xs font-semibold uppercase tracking-wider text-slate-400">Sizes</span>
              {sections.map((s) => (
                <button
                  type="button"
                  key={s.size_label}
                  onClick={() => jumpToSize(s)}
                  className="shrink-0 rounded-full bg-slate-100 px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-amber-400 hover:text-slate-900">
                  {sizeName(s.size_label, s.size_marla)} <span className="text-slate-400">{s.total}</span>
                </button>
              ))}
            </nav>
          )}
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 pt-10 sm:px-6">
        {error ? (
          <div className="rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200/70">
            <p className="text-slate-600">{error}</p>
            <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="mt-4 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700">
              Try again
            </button>
          </div>
        ) : sections === null ? (
          <>
            <SkeletonRow />
            <SkeletonRow />
          </>
        ) : sections.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow-sm ring-1 ring-slate-200/70">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
              <Home size={26} />
            </span>
            <p className="mt-4 text-lg font-semibold text-slate-900">No houses match your search</p>
            <p className="mt-1 text-sm text-slate-500">Try another area or a different search.</p>
            {hasFilters && (
              <button type="button" onClick={() => setParams({ area: "", q: "" })} className="mt-5 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-2 pb-2">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Browse by size</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {total.toLocaleString()} {total === 1 ? "house" : "houses"}
                  {hasFilters ? " match your search" : " available"} · tap a size to see its houses
                </p>
              </div>
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <CalendarClock size={15} className="text-emerald-500" /> Listings updated every morning
              </p>
            </div>
            {sections.map((section) => (
              <SizeRow
                key={`${section.size_label}-${area}-${q}-${sort}`}
                section={section}
                filters={filters}
                perPage={PER_SECTION}
                open={openSizes.has(section.size_label)}
                onToggle={() => toggleSize(section.size_label)}
                tone="light"
              />
            ))}
          </>
        )}
      </div>
    </main>
  )
}
