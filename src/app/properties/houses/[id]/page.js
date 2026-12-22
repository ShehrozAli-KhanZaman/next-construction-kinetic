"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Bath, BedDouble, CalendarDays, CheckCircle2, ChevronRight, Home, MapPin, Phone, Ruler, Tag, UserRound } from "lucide-react"
import { FaWhatsapp } from "react-icons/fa"
import HouseGallery from "@/components/realtormfi/HouseGallery"
import HouseLocationMap from "@/components/realtormfi/HouseLocationMap"
import { coverSrc, fetchHouse, houseCode, houseFeatures, houseHeading, houseSize, houseTitle, whatsappLink } from "@/utils/realtormfiApi"
import { SHOW_HOUSE_NUMBER, SHOW_LOCATION_MAP } from "@/utils/realtormfiConfig"

function Stat({ icon: Icon, label, value }) {
  if (!value) return null
  return (
    <div className="rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10 backdrop-blur">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
        <Icon size={18} />
      </span>
      <p className="mt-3 text-lg font-semibold text-white">{value}</p>
      <p className="text-[11px] uppercase tracking-wider text-slate-400">{label}</p>
    </div>
  )
}

const NAVY = "bg-[#0b1627]"

export default function HouseDetailsPage() {
  const { id } = useParams()
  const [house, setHouse] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchHouse(id, controller.signal)
      .then((data) => setHouse(data.house))
      .catch((e) => e.name !== "AbortError" && setError(e.message))
    return () => controller.abort()
  }, [id])

  if (error) {
    return (
      <main className={`flex min-h-screen flex-col items-center justify-center px-4 text-center text-white ${NAVY}`}>
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-amber-300">
          <Home size={26} />
        </span>
        <p className="mt-4 text-xl font-semibold">{error}</p>
        <Link href="/properties/houses" className="mt-6 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-amber-300">
          Browse all houses
        </Link>
      </main>
    )
  }

  if (!house) {
    return (
      <main className={`min-h-screen px-4 pt-28 sm:px-6 ${NAVY}`}>
        <div className="mx-auto grid max-w-7xl animate-pulse gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="aspect-[16/10] rounded-2xl bg-white/10" />
          <div className="space-y-4">
            <div className="h-10 w-2/3 rounded bg-white/10" />
            <div className="h-5 w-1/2 rounded bg-white/10" />
            <div className="h-40 rounded-2xl bg-white/10" />
          </div>
        </div>
      </main>
    )
  }

  // Cover first, then the rest in the realtor's order.
  const images = [...house.images].sort((a, b) => (b.is_primary - a.is_primary) || a.display_order - b.display_order)
  const whatsapp = whatsappLink(house.agent_phone, house)
  const title = houseTitle(house)
  const size = houseSize(house)

  const hasPhotos = images.length > 0
  const features = houseFeatures(house)
  const facts = [
    ["Area", house.phase],
    ["Block", house.block],
    // House number hidden for now: visitors contact the agent for it (see realtormfiConfig).
    ["House number", SHOW_HOUSE_NUMBER && house.house_number],
    ["Size", size === house.size_label ? size : `${size} (${house.size_label})`],
    ["Covered area", house.covered_area_sqft && `${house.covered_area_sqft} sqft`],
    ["Condition", house.house_type],
    ["Stories", house.stories],
    ["Basement", house.basement],
    ["Kitchens", house.kitchens],
    ["Flooring", house.flooring],
    ["Listed", house.listing_date && new Date(house.listing_date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })],
  ].filter(([, v]) => v)

  return (
    <main className={`min-h-screen pb-24 text-white ${NAVY}`}>
      {/* Dark top: gallery, price and contact. A blurred copy of the cover tints the background. */}
      <div className={`relative isolate overflow-hidden text-white ${NAVY}`}>
        {hasPhotos && (
          <img
            src={coverSrc(house.cover, "thumb")}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover opacity-25 blur-3xl"
          />
        )}
        <div className="pointer-events-none absolute -left-40 top-0 -z-10 h-[420px] w-[420px] rounded-full bg-blue-500/15 blur-[120px]" />
        <div className="pointer-events-none absolute -right-32 bottom-0 -z-10 h-[360px] w-[360px] rounded-full bg-amber-400/10 blur-[120px]" />

        <div className="mx-auto max-w-7xl px-4 pb-12 pt-24 sm:px-6 sm:pb-16">
          <nav className="mb-6 flex items-center gap-1.5 text-sm text-slate-400" aria-label="Breadcrumb">
            <Link href="/properties/houses" className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-white">
              <ArrowLeft size={16} /> All houses
            </Link>
            <ChevronRight size={14} className="text-slate-600" />
            <span>{size}</span>
            <ChevronRight size={14} className="text-slate-600" />
            <span className="truncate text-slate-200">{houseCode(house)}</span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
            <HouseGallery images={images} title={title} />

            <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-slate-900">{size}</span>
                  {house.house_type && <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/10">{house.house_type}</span>}
                </div>
                <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{houseHeading(house)}</h1>
                <p className="mt-2 flex items-center gap-1.5 text-slate-300">
                  <MapPin size={16} className="text-amber-400" /> {house.area}
                </p>
                <div className="mt-5 flex items-end gap-3">
                  <p className="bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-[44px]">
                    {house.price_label}
                  </p>
                  {house.price_text && <p className="pb-1.5 text-sm text-slate-400">({house.price_text})</p>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Stat icon={BedDouble} label="Bedrooms" value={house.beds} />
                <Stat icon={Bath} label="Bathrooms" value={house.baths} />
                <Stat icon={Ruler} label="Size" value={size} />
              </div>

              <div className="rounded-2xl bg-white p-5 text-slate-900 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.6)]">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <UserRound size={20} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Contact agent</p>
                    <p className="truncate text-base font-semibold capitalize">{(house.agent_name || "Realtor MFI").toLowerCase()}</p>
                    {house.agency && <p className="truncate text-sm text-slate-500">{house.agency}</p>}
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {house.agent_phone && (
                    <a href={`tel:${house.agent_phone}`} className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">
                      <Phone size={16} /> Call
                    </a>
                  )}
                  {whatsapp && (
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600">
                      <FaWhatsapp size={17} /> WhatsApp
                    </a>
                  )}
                </div>
                {house.agent_phone && <p className="mt-3 text-center text-sm text-slate-500">{house.agent_phone}</p>}
                <p className="mt-3 border-t border-slate-100 pt-3 text-center text-xs text-slate-400">Mention {houseCode(house)} when you call</p>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* Lower half: same navy as the top, content on glass cards. */}
      <div className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        <div className="pointer-events-none absolute right-0 top-24 h-[380px] w-[380px] rounded-full bg-blue-500/10 blur-[130px]" />
        <div className="relative mx-auto grid max-w-7xl gap-6 px-4 pt-10 sm:px-6 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
          <div className="min-w-0 space-y-6">
            {features.length > 0 && (
              <div className="rounded-3xl bg-white/[0.04] p-6 ring-1 ring-white/10">
                <h2 className="text-xl font-bold tracking-tight">Features</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 rounded-xl bg-white/[0.05] px-4 py-3 text-sm font-medium text-slate-100 ring-1 ring-white/10">
                      <CheckCircle2 size={17} className="shrink-0 text-emerald-400" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {house.remarks && (
              <div className="rounded-3xl bg-white/[0.04] p-6 ring-1 ring-white/10">
                <h2 className="text-xl font-bold tracking-tight">Remarks</h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-300">{house.remarks}</p>
              </div>
            )}
            {SHOW_LOCATION_MAP && <HouseLocationMap house={house} />}
          </div>

          <div className="h-fit rounded-3xl bg-white/[0.04] p-6 ring-1 ring-white/10 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold tracking-tight">Property details</h2>
            <dl className="mt-3 divide-y divide-white/10 text-sm">
              {facts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-3">
                  <dt className="text-slate-400">{k}</dt>
                  <dd className="text-right font-semibold text-slate-100">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-white/[0.05] px-3 py-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Tag size={13} /> {houseCode(house)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={13} /> Updated {new Date(house.updated_at).toLocaleDateString("en-GB")}
              </span>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
