"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Home, Search, SlidersHorizontal, X } from "lucide-react"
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
    <div className="animate-pulse">
      <div className="mb-4 h-8 w-40 rounded-lg bg-white/10" />
      <div className="flex gap-5 overflow-hidden">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="w-[82vw] max-w-[340px] shrink-0 overflow-hidden rounded-2xl bg-white/5 sm:w-[320px] lg:w-[340px]">
            <div className="aspect-[4/3] bg-white/10" />
            <div className="space-y-3 p-4">
              <div className="h-4 w-2/3 rounded bg-white/10" />
              <div className="h-3 w-1/2 rounded bg-white/10" />
              <div className="h-3 w-3/4 rounded bg-white/10" />
            </div>
          </div>
        ))}
      </div>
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

  return (
    <main className="min-h-screen overflow-x-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 pb-24 text-white">
      <header className="relative overflow-hidden border-b border-white/10">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-28 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-300">Realtor MFI · DHA Lahore</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Houses for sale</h1>
          <p className="mt-3 max-w-2xl text-slate-300">
            Hand-picked houses, updated daily. Browse by size, swipe through each row, and open any house for the full photo gallery.
          </p>

          <div className="mt-8 grid gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 backdrop-blur sm:grid-cols-[1fr_auto_auto]">
            <label className="relative flex items-center">
              <Search size={18} className="pointer-events-none absolute left-3 text-slate-400" />
              <input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search area, price or ID"
                className="h-11 w-full rounded-xl bg-slate-900/70 pl-10 pr-9 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {searchText && (
                <button type="button" onClick={() => setSearchText("")} className="absolute right-2 p-1 text-slate-400 hover:text-white" aria-label="Clear search">
                  <X size={16} />
                </button>
              )}
            </label>
            <select
              value={area}
              onChange={(e) => setParams({ area: e.target.value })}
              className="h-11 rounded-xl bg-slate-900/70 px-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Area">
              <option value="">All areas</option>
              {area && !filterOptions.areas.some((a) => a.area === area) && <option value={area}>{area}</option>}
              {filterOptions.areas.map((a) => (
                <option key={a.area} value={a.area}>
                  {a.area} ({a.count})
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2">
              <SlidersHorizontal size={18} className="text-slate-400" />
              <select
                value={sort}
                onChange={(e) => setParams({ sort: e.target.value === "newest" ? "" : e.target.value })}
                className="h-11 rounded-xl bg-slate-900/70 px-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
            <nav className="mt-5 flex flex-wrap gap-2" aria-label="Jump to size">
              {sections.map((s) => (
                <button
                  type="button"
                  key={s.size_label}
                  onClick={() => jumpToSize(s)}
                  className="rounded-full bg-white/5 px-4 py-1.5 text-sm text-slate-200 ring-1 ring-white/10 transition hover:bg-amber-400 hover:text-slate-900">
                  {sizeName(s.size_label, s.size_marla)} <span className="opacity-60">· {s.total}</span>
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-4 px-4 pt-12 sm:px-6">
        {error ? (
          <div className="rounded-2xl bg-red-500/10 p-8 text-center ring-1 ring-red-500/30">
            <p className="text-red-200">{error}</p>
            <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="mt-4 rounded-full bg-white/10 px-5 py-2 text-sm hover:bg-white/20">
              Try again
            </button>
          </div>
        ) : sections === null ? (
          <>
            <SkeletonRow />
            <SkeletonRow />
          </>
        ) : sections.length === 0 ? (
          <div className="rounded-2xl bg-white/5 p-12 text-center ring-1 ring-white/10">
            <Home className="mx-auto text-slate-500" size={40} />
            <p className="mt-4 text-lg font-semibold">No houses match your search</p>
            {hasFilters && (
              <button type="button" onClick={() => setParams({ area: "", q: "" })} className="mt-4 rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold hover:bg-blue-500">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="pb-1 text-sm text-slate-400">
              {total} {total === 1 ? "house" : "houses"}
              {hasFilters ? " match your search" : " available"}
            </p>
            {sections.map((section) => (
              <SizeRow
                key={`${section.size_label}-${area}-${q}-${sort}`}
                section={section}
                filters={filters}
                perPage={PER_SECTION}
                open={openSizes.has(section.size_label)}
                onToggle={() => toggleSize(section.size_label)}
              />
            ))}
          </>
        )}
      </div>
    </main>
  )
}
