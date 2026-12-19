"use client"

import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, ImagePlus, Loader2, Search } from "lucide-react"
import HouseImage from "../HouseImage"
import { adminSearchHouses, coverSrc, fetchFilters, houseCode, MAX_IMAGES } from "@/utils/realtormfiApi"

const PER_PAGE = 20

export default function HouseSearch({ selectedId, onSelect, onError, refreshKey }) {
  const [text, setText] = useState("")
  const [filters, setFilters] = useState({ q: "", size: "", area: "", listed: "listed", images: "any" })
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [options, setOptions] = useState({ sizes: [], areas: [] })

  useEffect(() => {
    fetchFilters().then(setOptions).catch(() => {})
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((f) => (f.q === text.trim() ? f : { ...f, q: text.trim() }))
      setPage(1)
    }, 350)
    return () => clearTimeout(timer)
  }, [text])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    adminSearchHouses({ ...filters, page, per_page: PER_PAGE, sort: "id" }, controller.signal)
      .then((data) => setResult(data))
      .catch((e) => e.name !== "AbortError" && onError(e))
      .finally(() => setLoading(false))
    return () => controller.abort()
  }, [filters, page, refreshKey, onError])

  const set = (key) => (e) => {
    setFilters((f) => ({ ...f, [key]: e.target.value }))
    setPage(1)
  }

  const selectClass = "h-10 rounded-lg bg-slate-900 px-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500"
  const meta = result?.metadata

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-2 border-b border-white/10 p-4">
        <label className="relative flex items-center">
          <Search size={17} className="pointer-events-none absolute left-3 text-slate-400" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="House ID, number, area, price…"
            className="h-11 w-full rounded-xl bg-slate-900 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <select value={filters.size} onChange={set("size")} className={selectClass} aria-label="Size">
            <option value="">All sizes</option>
            {options.sizes.map((s) => (
              <option key={s.size_label} value={s.size_label}>
                {s.size_label}
              </option>
            ))}
          </select>
          <select value={filters.area} onChange={set("area")} className={selectClass} aria-label="Area">
            <option value="">All areas</option>
            {options.areas.map((a) => (
              <option key={a.area} value={a.area}>
                {a.area}
              </option>
            ))}
          </select>
          <select value={filters.images} onChange={set("images")} className={selectClass} aria-label="Photos">
            <option value="any">With or without photos</option>
            <option value="none">No photos yet</option>
            <option value="some">Has photos</option>
          </select>
          <select value={filters.listed} onChange={set("listed")} className={selectClass} aria-label="Listing status">
            <option value="listed">On the website</option>
            <option value="unlisted">Removed from sheet</option>
            <option value="all">All houses</option>
          </select>
        </div>
        <p className="flex items-center gap-2 text-xs text-slate-400">
          {loading && <Loader2 size={13} className="animate-spin" />}
          {meta ? `${meta.total} houses` : "Loading…"}
        </p>
      </div>

      <ul className="flex-1 space-y-2 overflow-y-auto p-3">
        {result?.houses.map((house) => {
          const active = house.house_id === selectedId
          return (
            <li key={house.house_id}>
              <div className={`flex gap-3 rounded-xl p-2 ring-1 transition ${active ? "bg-blue-600/20 ring-blue-500" : "bg-white/5 ring-white/10 hover:bg-white/10"}`}>
                <button type="button" onClick={() => onSelect(house.house_id)} className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-lg" aria-label={`Open ${houseCode(house)}`}>
                  <HouseImage src={coverSrc(house.cover, "thumb")} alt="" className="h-full w-full object-cover" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-400">
                    {houseCode(house)} · {house.size_label}
                    {!house.is_listed && <span className="ml-1 rounded bg-red-500/20 px-1.5 text-red-200">removed</span>}
                  </p>
                  <p className="truncate text-sm font-semibold text-white">
                    #{house.house_number} · {house.area}
                  </p>
                  <p className="text-xs text-slate-300">
                    {house.price_label}
                    {house.beds && ` · ${house.beds} bed`}
                    {house.baths && ` · ${house.baths} bath`}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className={`text-xs ${house.image_count ? "text-emerald-300" : "text-amber-300"}`}>
                      {house.image_count}/{MAX_IMAGES} photos
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelect(house.house_id)}
                      className="flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-500">
                      <ImagePlus size={13} /> Manage images
                    </button>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
        {result && result.houses.length === 0 && <li className="p-6 text-center text-sm text-slate-400">No houses found.</li>}
      </ul>

      {meta && meta.total_pages > 1 && (
        <div className="flex items-center justify-between border-t border-white/10 p-3 text-sm text-slate-300">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="flex items-center gap-1 rounded-lg px-3 py-1.5 hover:bg-white/10 disabled:opacity-30">
            <ChevronLeft size={16} /> Prev
          </button>
          <span>
            Page {meta.current_page} of {meta.total_pages}
          </span>
          <button type="button" disabled={page >= meta.total_pages} onClick={() => setPage((p) => p + 1)} className="flex items-center gap-1 rounded-lg px-3 py-1.5 hover:bg-white/10 disabled:opacity-30">
            Next <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
