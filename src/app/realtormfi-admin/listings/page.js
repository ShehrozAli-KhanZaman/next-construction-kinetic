"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ImageOff, Search, X } from "lucide-react"
import AdminShell from "@/components/realtormfi/admin/AdminShell"
import SizeRow from "@/components/realtormfi/SizeRow"
import { adminSearchHouses, fetchSections, sortSectionsLargestFirst } from "@/utils/realtormfiApi"

const PER_SECTION = 12

// The realtor's view of the live listings: same rows as the public houses page, but every card
// has "Manage images", which opens the image manager with that house loaded.
function Listings({ onAuthError }) {
  const [text, setText] = useState("")
  const [q, setQ] = useState("")
  const [sections, setSections] = useState(null)
  const [error, setError] = useState(null)
  const [withoutPhotos, setWithoutPhotos] = useState(null)
  const [openSizes, setOpenSizes] = useState(() => new Set())
  const filters = useMemo(() => ({ q, sort: "newest" }), [q])

  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 350)
    return () => clearTimeout(t)
  }, [text])

  useEffect(() => {
    const controller = new AbortController()
    setSections(null)
    setError(null)
    fetchSections({ ...filters, per_section: PER_SECTION }, controller.signal)
      .then((d) => {
        const sorted = sortSectionsLargestFirst(d.sections)
        setSections(sorted)
        setOpenSizes(new Set(filters.q ? sorted.map((s) => s.size_label) : []))
      })
      .catch((e) => e.name !== "AbortError" && setError(e.message))
    return () => controller.abort()
  }, [filters])

  useEffect(() => {
    adminSearchHouses({ images: "none", per_page: 1 })
      .then((d) => setWithoutPhotos(d.metadata.total))
      .catch(onAuthError)
  }, [onAuthError])

  const toggleSize = useCallback((label) => {
    setOpenSizes((prev) => {
      const next = new Set(prev)
      next.has(label) ? next.delete(label) : next.add(label)
      return next
    })
  }, [])

  const total = sections?.reduce((n, s) => n + s.total, 0) ?? 0

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 overflow-x-hidden px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Listings</h1>
          <p className="mt-1 text-sm text-slate-400">
            {sections ? `${total} houses on the website` : "Loading…"}
            {withoutPhotos !== null && (
              <>
                {" · "}
                <Link href="/realtormfi-admin" className="inline-flex items-center gap-1 text-amber-300 hover:underline">
                  <ImageOff size={14} /> {withoutPhotos} without photos
                </Link>
              </>
            )}
          </p>
        </div>
        <label className="relative flex w-full items-center sm:w-80">
          <Search size={17} className="pointer-events-none absolute left-3 text-slate-400" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search area, number, price or ID"
            className="h-11 w-full rounded-xl bg-slate-900 pl-10 pr-9 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {text && (
            <button type="button" onClick={() => setText("")} className="absolute right-2 p-1 text-slate-400 hover:text-white" aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </label>
      </div>

      {error && <p className="rounded-2xl bg-red-500/10 p-6 text-center text-red-200 ring-1 ring-red-500/30">{error}</p>}
      {sections?.length === 0 && <p className="rounded-2xl bg-white/5 p-10 text-center text-slate-400">No houses found.</p>}
      {sections?.map((section) => (
        <SizeRow
          key={`${section.size_label}-${q}`}
          section={section}
          filters={filters}
          perPage={PER_SECTION}
          manageable
          open={openSizes.has(section.size_label)}
          onToggle={() => toggleSize(section.size_label)}
        />
      ))}
    </main>
  )
}

export default function RealtorMfiListingsAdmin() {
  return <AdminShell>{(onAuthError) => <Listings onAuthError={onAuthError} />}</AdminShell>
}
