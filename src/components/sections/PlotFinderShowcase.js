"use client"

import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight, Compass, Layers, MapPin, Navigation, Search } from "lucide-react"

// Home page "Plot finder" section: explains the tool and shows an illustrated map preview.
// The preview is a drawing, not live data; the button opens the real finder at /plot-finder.

const ease = [0.22, 1, 0.36, 1]

const STATS = [
  { value: "13", label: "DHA areas" },
  { value: "175", label: "Blocks mapped" },
  { value: "120k+", label: "Plots located" },
]

const STEPS = [
  { icon: Layers, title: "Choose area" },
  { icon: Compass, title: "Pick block" },
  { icon: Search, title: "Enter plot no." },
]

// The main call to action, used beside the text and (on phones) under the map.
function OpenFinderButton({ className = "" }) {
  return (
    <Link
      href="/plot-finder"
      className={`group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#2f9a33] to-[#3fb544] py-3.5 pl-3.5 pr-6 text-base font-semibold text-white shadow-[0_18px_40px_-12px_rgba(51,161,55,0.65)] ring-1 ring-white/15 transition duration-300 hover:-translate-y-0.5 hover:from-[#f7b928] hover:to-[#ffcf4d] hover:text-[#071018] hover:shadow-[0_22px_44px_-12px_rgba(247,185,40,0.6)] ${className}`}>
      <span className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/25 opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 transition group-hover:bg-[#071018]/10">
        <MapPin size={18} strokeWidth={2.4} />
      </span>
      Open Plot Finder
      <ArrowRight size={18} className="transition duration-300 group-hover:translate-x-1" />
    </Link>
  )
}

// Plot grid for the drawing: [x, y, w, h]. Rows of plots between roads.
const PLOTS = (() => {
  const rows = [
    { y: 34, h: 56 },
    { y: 96, h: 56 },
    { y: 196, h: 56 },
    { y: 258, h: 56 },
    { y: 358, h: 56 },
  ]
  const cols = [30, 82, 134, 186, 238, 318, 370, 422, 474, 526]
  const plots = []
  // Leave room for a park (bottom left) and the canal (bottom right).
  const open = (x, y) => (y === 358 && x < 180) || (y === 358 && x > 460)
  rows.forEach(({ y, h }) => cols.forEach((x) => !open(x, y) && plots.push([x, y, 46, h])))
  return plots
})()
const TARGET = { x: 370, y: 196, w: 46, h: 56 }

function MapPreview({ animate }) {
  return (
    <div className="relative">
      <div className="absolute -inset-6 rounded-[36px] bg-gradient-to-br from-[#33a137]/25 via-transparent to-[#f7b928]/20 blur-2xl" />
      <div className="relative overflow-hidden rounded-[28px] bg-[#f4f6f9] ring-1 ring-white/20 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] transition duration-500 group-hover:ring-[#f7b928]/60 group-hover:shadow-[0_48px_90px_-30px_rgba(0,0,0,0.9)]">
        <svg viewBox="0 0 600 450" className="block h-auto w-full" role="img" aria-label="Illustration of a plot highlighted on a block map">
          <defs>
            <pattern id="pf-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20 0H0V20" fill="none" stroke="#94a3b8" strokeOpacity="0.12" />
            </pattern>
            <radialGradient id="pf-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#f7b928" stopOpacity="0.35" />
              <stop offset="1" stopColor="#f7b928" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="600" height="450" fill="#eef1f5" />
          <rect width="600" height="450" fill="url(#pf-grid)" />
          {/* park and water */}
          <rect x="30" y="358" width="150" height="56" rx="8" fill="#d5ecd4" />
          <g fill="#a9d6a6">
            <circle cx="62" cy="380" r="10" /><circle cx="92" cy="394" r="12" /><circle cx="128" cy="378" r="9" /><circle cx="156" cy="396" r="10" />
          </g>
          <path d="M600 330 C540 340 520 380 470 392 C430 402 410 430 400 450 H600 Z" fill="#cfe3f6" />
          {/* roads */}
          <g fill="#ffffff">
            <rect x="0" y="154" width="600" height="36" />
            <rect x="0" y="320" width="600" height="32" />
            <rect x="288" y="0" width="24" height="450" />
          </g>
          <g stroke="#f7b928" strokeOpacity="0.7" strokeWidth="2" strokeDasharray="10 10">
            <path d="M0 172 H600" />
            <path d="M300 0 V450" />
          </g>
          {/* plots */}
          {PLOTS.map(([x, y, w, h]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="5" fill="#e2e7ee" stroke="#cdd5e0" />
          ))}
          {/* highlighted plot */}
          <circle cx={TARGET.x + TARGET.w / 2} cy={TARGET.y + TARGET.h / 2} r="90" fill="url(#pf-glow)" />
          <rect x={TARGET.x} y={TARGET.y} width={TARGET.w} height={TARGET.h} rx="5" fill="#f7b928" stroke="#e09a12" strokeWidth="2" />
          <text x="160" y="176" fill="#94a3b8" fontSize="11" fontWeight="600" letterSpacing="2">MAIN BOULEVARD</text>
        </svg>

        {/* pulsing pin over the plot */}
        <div
          className="pointer-events-none absolute"
          style={{ left: `${((TARGET.x + TARGET.w / 2) / 600) * 100}%`, top: `${(TARGET.y / 450) * 100}%` }}>
          <div className="relative -translate-x-1/2 -translate-y-full">
            {animate && <span className="absolute left-1/2 top-[22px] h-10 w-10 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-[#f7b928]/40" />}
            <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#f7b928] text-[#071018] shadow-lg shadow-[#b7791f]/40 ring-4 ring-white/70">
              <MapPin size={20} strokeWidth={2.4} />
            </span>
          </div>
        </div>

        {/* search card */}
        <motion.div
          initial={animate ? { opacity: 0, y: -12 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.6, ease, delay: 0.2 }}
          className="absolute left-2 top-2 flex items-center gap-1 whitespace-nowrap rounded-xl bg-white/95 p-1 text-[10px] font-semibold text-slate-700 shadow-lg shadow-slate-900/10 ring-1 ring-slate-200 sm:left-4 sm:top-4 sm:gap-2 sm:rounded-2xl sm:p-1.5 sm:text-xs">
          <span className="rounded-lg bg-slate-100 px-2 py-1 sm:rounded-xl sm:px-3 sm:py-1.5">DHA Phase 5</span>
          <span className="rounded-lg bg-slate-100 px-2 py-1 sm:rounded-xl sm:px-3 sm:py-1.5">Block A</span>
          <span className="rounded-lg bg-slate-100 px-2 py-1 sm:rounded-xl sm:px-3 sm:py-1.5">Plot 243</span>
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#33a137] text-white sm:h-8 sm:w-8 sm:rounded-xl">
            <Search size={14} />
          </span>
        </motion.div>

        {/* hover hint: the whole preview opens the finder */}
        <span className="pointer-events-none absolute right-3 top-3 hidden items-center gap-1.5 rounded-full bg-[#071018]/85 px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition duration-300 group-hover:opacity-100 sm:right-4 sm:top-4 lg:inline-flex">
          Open the map <ArrowRight size={13} />
        </span>

        {/* result card */}
        <motion.div
          initial={animate ? { opacity: 0, y: 14 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.6, ease, delay: 0.45 }}
          className="absolute bottom-2 right-2 flex items-center gap-2 rounded-xl bg-white p-2 pr-3 shadow-lg shadow-slate-900/10 ring-1 ring-slate-200 sm:gap-3 sm:rounded-2xl sm:p-3 sm:pr-4 sm:bottom-4 sm:right-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#33a137]/12 text-[#2f8f33] sm:h-10 sm:w-10 sm:rounded-xl">
            <Navigation size={18} />
          </span>
          <span className="leading-tight">
            <span className="block text-xs font-semibold text-slate-900 sm:text-sm">Plot located</span>
            <span className="hidden text-[11px] text-slate-500 sm:block">1 Kanal · directions in Google Maps</span>
          </span>
        </motion.div>
      </div>
      <p className="mt-3 text-center text-[11px] text-white/35">Illustration. The finder uses the real DHA plot coordinates.</p>
    </div>
  )
}

export default function PlotFinderShowcase() {
  const reduceMotion = useReducedMotion()
  const animate = !reduceMotion
  const rise = (delay = 0) =>
    animate
      ? {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { duration: 0.6, ease, delay },
        }
      : {}

  return (
    <section id="plot-finder" className="relative px-4 sm:px-6">
      <div className="relative mx-auto w-full max-w-[76rem] overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0d1a2c] via-[#0b1524] to-[#0a1a16] ring-1 ring-white/10">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#33a137]/15 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-[#f7b928]/10 blur-[110px]" />

        <div className="relative grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:p-14">
          <div>
            <motion.p
              {...rise()}
              className="inline-flex items-center gap-2 rounded-full bg-[#f7b928]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#f7b928] ring-1 ring-[#f7b928]/25">
              <MapPin size={13} /> Plot finder
            </motion.p>
            <motion.h2 {...rise(0.05)} className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-[2.6rem]">
              Find any DHA plot on the map <span className="text-[#f7b928]">in seconds.</span>
            </motion.h2>
            <motion.p {...rise(0.1)} className="mt-4 max-w-lg text-sm leading-relaxed text-white/65 sm:text-base">
              See exactly where a plot sits before you visit: its block, the roads and parks around it, and the plots next door.
            </motion.p>

            <motion.ol {...rise(0.15)} className="mt-8 grid grid-cols-3 gap-2 sm:gap-3">
              {STEPS.map(({ icon: Icon, title }, i) => (
                <li
                  key={title}
                  className="relative flex flex-col items-center gap-2.5 rounded-2xl bg-white/[0.04] px-2 py-4 text-center ring-1 ring-white/[0.08] sm:flex-row sm:px-4 sm:text-left">
                  {i < STEPS.length - 1 && (
                    <ArrowRight
                      size={14}
                      className="absolute -right-[13px] top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-[#0c1725] text-white/30 sm:block"
                    />
                  )}
                  <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#33a137]/15 text-[#5fd163]">
                    <Icon size={18} />
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#f7b928] text-[10px] font-bold text-[#071018]">
                      {i + 1}
                    </span>
                  </span>
                  <span className="text-[13px] font-semibold leading-tight text-white sm:text-sm">{title}</span>
                </li>
              ))}
            </motion.ol>

            <motion.div {...rise(0.2)} className="mt-8">
              <OpenFinderButton className="w-full sm:w-auto" />
            </motion.div>

            <motion.dl {...rise(0.25)} className="mt-8 grid max-w-md grid-cols-3 divide-x divide-white/10 rounded-2xl bg-white/[0.03] py-3 ring-1 ring-white/[0.07]">
              {STATS.map(({ value, label }) => (
                <div key={label} className="flex flex-col items-center px-2 text-center">
                  <dt className="order-2 text-[10px] font-medium uppercase tracking-[0.14em] text-white/45">{label}</dt>
                  <dd className="order-1 text-xl font-bold text-white sm:text-2xl">{value}</dd>
                </div>
              ))}
            </motion.dl>
          </div>

          <motion.div {...rise(0.1)}>
            <Link
              href="/plot-finder"
              aria-label="Open Plot Finder"
              className="group block rounded-[28px] transition duration-500 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7b928]">
              <MapPreview animate={animate} />
            </Link>
            <OpenFinderButton className="mt-5 w-full lg:hidden" />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
