"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Bath, BedDouble, CalendarDays, CheckCircle2, MapPin, Phone, Ruler, Tag } from "lucide-react"
import { FaWhatsapp } from "react-icons/fa"
import HouseGallery from "@/components/realtormfi/HouseGallery"
import { fetchHouse, houseCode, houseHeading, houseSize, houseTitle, whatsappLink } from "@/utils/realtormfiApi"
import { SHOW_HOUSE_NUMBER } from "@/utils/realtormfiConfig"

function Stat({ icon: Icon, label, value }) {
  if (!value) return null
  return (
    <div className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
      <Icon size={20} className="text-amber-300" />
      <p className="mt-2 text-lg font-semibold text-white">{value}</p>
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
    </div>
  )
}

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
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-center text-white">
        <p className="text-xl font-semibold">{error}</p>
        <Link href="/properties/houses" className="mt-6 rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold hover:bg-blue-500">
          Browse all houses
        </Link>
      </main>
    )
  }

  if (!house) {
    return (
      <main className="min-h-screen bg-slate-950 px-4 pt-28 sm:px-6">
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

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 pb-24 text-white">
      <div className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <div className="mb-5">
          <Link href="/properties/houses" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">
            <ArrowLeft size={16} /> All houses
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <HouseGallery images={images} title={title} />

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-slate-900">{size}</span>
                {house.house_type && <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium">{house.house_type}</span>}
                <span className="text-xs text-slate-500">{houseCode(house)}</span>
              </div>
              <h1 className="mt-3 text-3xl font-bold tracking-tight">{houseHeading(house)}</h1>
              <p className="mt-1 flex items-center gap-1.5 text-slate-300">
                <MapPin size={16} className="text-blue-400" /> {house.area}
              </p>
              <p className="mt-4 text-4xl font-bold text-amber-300">{house.price_label}</p>
              {house.price_text && <p className="text-sm text-slate-500">Listed as {house.price_text}</p>}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Stat icon={BedDouble} label="Bedrooms" value={house.beds} />
              <Stat icon={Bath} label="Bathrooms" value={house.baths} />
              <Stat icon={Ruler} label="Size" value={size} />
            </div>

            <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
              <p className="text-sm font-semibold text-slate-300">Contact</p>
              <p className="mt-1 text-lg font-semibold capitalize">{(house.agent_name || "Realtor MFI").toLowerCase()}</p>
              {house.agency && <p className="text-sm text-slate-400">{house.agency}</p>}
              <div className="mt-4 grid grid-cols-2 gap-3">
                {house.agent_phone && (
                  <a href={`tel:${house.agent_phone}`} className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold hover:bg-blue-500">
                    <Phone size={16} /> Call
                  </a>
                )}
                {whatsapp && (
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-semibold hover:bg-emerald-400">
                    <FaWhatsapp size={17} /> WhatsApp
                  </a>
                )}
              </div>
              {house.agent_phone && <p className="mt-3 text-center text-sm text-slate-400">{house.agent_phone}</p>}
            </div>
          </aside>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-8">
            {house.features?.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold">Features</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {house.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-sm ring-1 ring-white/10">
                      <CheckCircle2 size={17} className="shrink-0 text-emerald-400" /> {f}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {house.remarks && (
              <section>
                <h2 className="text-xl font-semibold">Remarks</h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-300">{house.remarks}</p>
              </section>
            )}
          </div>
          <section className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
            <h2 className="text-lg font-semibold">Details</h2>
            <dl className="mt-4 divide-y divide-white/10 text-sm">
              {[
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
                ["Listed", house.listing_date && new Date(house.listing_date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })],
              ]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-400">{k}</dt>
                    <dd className="text-right font-medium">{v}</dd>
                  </div>
                ))}
            </dl>
            <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <Tag size={13} /> {houseCode(house)}
              <CalendarDays size={13} className="ml-2" /> Updated {new Date(house.updated_at).toLocaleDateString("en-GB")}
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}
