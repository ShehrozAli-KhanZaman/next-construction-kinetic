"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react"
import { HOME_CONTAINER } from "@/components/home/homeLayout"

// Closing footer for the home page: brand, quick links and the same contact details as /contact.

const WHATSAPP = "https://wa.me/message/2HVNP5DPG5BOP1"

const EXPLORE = [
  { label: "Houses for sale", href: "/properties/houses" },
  { label: "Plot finder", href: "/plot-finder" },
  { label: "Featured project", href: "/projects/the-springs" },
  { label: "Construction", href: "/#construction" },
  { label: "House layouts", href: "/#layouts" },
]

const CONTACT = [
  { icon: Phone, label: "+92 320 430 0002", href: "tel:+923204300002" },
  { icon: Mail, label: "farhan@realtormfi.com", href: "mailto:farhan@realtormfi.com" },
  { icon: MessageCircle, label: "Chat on WhatsApp", href: WHATSAPP, external: true },
]

export default function HomeFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="relative px-4 pb-24 pt-10 sm:px-6 sm:pb-10 sm:pt-14">
      <div className={HOME_CONTAINER}>
        <div className="h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-16">
          <div className="sm:col-span-2 lg:col-span-1">
            <Image src="/images/Logo/RealtorMfiNew.png" alt="Realtor MFI" width={205} height={52} className="h-11 w-auto" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/55">
              Houses, plots and construction in DHA Lahore, from one team you can call directly.
            </p>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-6 inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/10 transition hover:bg-[#33a137] hover:ring-[#33a137]">
              Talk to an agent
              <ArrowUpRight size={15} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>

          <nav aria-label="Explore">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#f7b928]">Explore</h3>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-white/65 transition hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#f7b928]">Contact</h3>
            <ul className="mt-4 space-y-3">
              {CONTACT.map(({ icon: Icon, label, href, external }) => (
                <li key={href}>
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group inline-flex items-center gap-3 text-sm text-white/65 transition hover:text-white">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-white/70 ring-1 ring-white/10 transition group-hover:bg-[#33a137] group-hover:text-white group-hover:ring-[#33a137]">
                      <Icon size={14} />
                    </span>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/[0.08] pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Realtor MFI. All rights reserved.</p>
          <p>DHA Lahore · Pakistan</p>
        </div>
      </div>
    </footer>
  )
}
