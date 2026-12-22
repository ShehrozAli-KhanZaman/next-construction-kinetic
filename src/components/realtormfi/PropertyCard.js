"use client"

import Link from "next/link"
import { Bath, BedDouble, Camera, ImagePlus, MapPin, Phone, Ruler } from "lucide-react"
import { FaWhatsapp } from "react-icons/fa"
import HouseImage from "./HouseImage"
import { coverSrc, coverSrcSet, houseCode, houseFeatures, houseHeading, houseSize, houseTitle, whatsappLink } from "@/utils/realtormfiApi"

export default function PropertyCard({ house, manageHref, className = "" }) {
  const href = `/properties/houses/${house.house_id}`
  const whatsapp = whatsappLink(house.agent_phone, house)
  const features = houseFeatures(house).filter((f) => f !== house.house_type).slice(0, 3)
  const isNew = /new/i.test(house.house_type || "")
  const title = houseTitle(house)
  const size = houseSize(house)

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200/80 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.35)] transition duration-300 hover:-translate-y-1 hover:ring-amber-300/70 hover:shadow-[0_22px_45px_-18px_rgba(15,23,42,0.45)] ${className}`}>
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden" aria-label={`View ${title}`}>
        <HouseImage
          src={coverSrc(house.cover, "card")}
          srcSet={coverSrcSet(house.cover)}
          sizes="(max-width: 640px) 80vw, 340px"
          alt={title}
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/20" />
        <div className="absolute left-3 top-3 flex gap-2">
          <span className="rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            {size}
          </span>
          {isNew && (
            <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-slate-900">Brand new</span>
          )}
        </div>
        {house.image_count > 0 ? (
          <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
            <Camera size={13} /> {house.image_count}
          </span>
        ) : (
          <span className="absolute bottom-3.5 right-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-medium text-slate-200 backdrop-blur">
            Photos coming soon
          </span>
        )}
        <p className="absolute bottom-3 left-3 text-xl font-bold tracking-tight text-white drop-shadow">{house.price_label}</p>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <Link href={href} className="block">
          <h3 className="line-clamp-1 text-base font-semibold text-slate-900 transition group-hover:text-amber-600">
            {houseHeading(house)}
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-500">
            <MapPin size={14} className="shrink-0 text-amber-500" />
            <span className="line-clamp-1">{house.area}</span>
          </p>
        </Link>

        <div className="flex items-center gap-4 text-sm font-medium text-slate-700">
          {house.beds && (
            <span className="flex items-center gap-1.5" title="Bedrooms">
              <BedDouble size={16} className="text-slate-400" /> {house.beds} Beds
            </span>
          )}
          {house.baths && (
            <span className="flex items-center gap-1.5" title="Bathrooms">
              <Bath size={16} className="text-slate-400" /> {house.baths} Baths
            </span>
          )}
          <span className="flex items-center gap-1.5" title="Size">
            <Ruler size={16} className="text-slate-400" /> {size}
          </span>
        </div>

        {features.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {features.map((f) => (
              <span key={f} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                {f}
              </span>
            ))}
          </div>
        )}

        {house.remarks && <p className="line-clamp-2 text-sm text-slate-500">{house.remarks}</p>}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-slate-400">{houseCode(house)}</p>
            {house.agent_name && <p className="truncate text-xs font-semibold capitalize text-slate-700">{house.agent_name.toLowerCase()}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {manageHref && (
              <Link
                href={manageHref}
                className="flex h-9 items-center gap-1.5 rounded-full bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-500"
                title="Manage images">
                <ImagePlus size={15} /> Manage images
              </Link>
            )}
            {!manageHref && house.agent_phone && (
              <a
                href={`tel:${house.agent_phone}`}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-900 hover:text-white"
                aria-label="Call">
                <Phone size={16} />
              </a>
            )}
            {!manageHref && whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white transition hover:bg-emerald-400"
                aria-label="WhatsApp">
                <FaWhatsapp size={17} />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
