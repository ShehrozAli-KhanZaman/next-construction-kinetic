"use client"

import { motion } from "framer-motion"
import { ChevronDown } from "lucide-react"

const pad = (n) => String(n).padStart(2, "0")

/**
 * The four-step construction journey.
 *
 * One DOM tree serves both layouts:
 * - md and up: a horizontal blueprint rail (four stations joined by a line that
 *   fills up to the current step), with the stage spanning the full width below.
 * - below md: a vertical stepper; the stage opens directly under the current step,
 *   like an accordion, using flex `order` so nothing is rendered twice.
 */
export default function ProcessRail({ steps, activeId, onSelect, stageId, children }) {
  const activeIndex = Math.max(
    0,
    steps.findIndex((step) => step.id === activeId)
  )

  return (
    <div className="relative flex flex-col md:grid md:grid-cols-4 md:gap-3 lg:gap-4">
      {/* Mobile spine */}
      <span
        aria-hidden="true"
        className="absolute bottom-6 left-[21px] top-6 w-px bg-gradient-to-b from-white/25 via-white/15 to-transparent md:hidden"
      />

      {steps.map((step, index) => {
        const Icon = step.icon
        const active = index === activeIndex
        const done = index < activeIndex
        const isLast = index === steps.length - 1

        return (
          <button
            key={step.id}
            id={`construction-step-${step.id}`}
            type="button"
            onClick={() => onSelect(step.id)}
            aria-controls={stageId}
            aria-expanded={active}
            aria-current={active ? "step" : undefined}
            style={{ order: index * 2 }}
            className="group relative flex scroll-mt-24 items-start gap-4 rounded-2xl py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#f7b928]/70 md:!order-none md:block md:h-full md:py-0"
          >
            {/* ---------- Mobile: numbered node + text ---------- */}
            <span
              className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-[13px] font-medium tabular-nums transition-all duration-300 md:hidden ${
                active
                  ? "border-[#33a137] bg-[#33a137] text-white shadow-[0_0_0_6px_rgba(51,161,55,0.14)]"
                  : done
                    ? "border-[#f7b928]/60 bg-[#0c1726] text-[#f7b928]"
                    : "border-white/25 bg-[#0c1726] text-white/75"
              }`}
            >
              {pad(index + 1)}
            </span>
            <span className="min-w-0 flex-1 pt-1.5 md:hidden">
              <span className={`block text-base font-semibold ${active ? "text-white" : "text-white/85"}`}>
                {step.label}
              </span>
              <span className="mt-0.5 block text-sm text-white/65">{step.line}</span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`mt-3 h-4 w-4 shrink-0 text-white/60 transition-transform duration-300 md:hidden ${
                active ? "rotate-180 text-[#f7b928]" : ""
              }`}
            />

            {/* ---------- md+: step card ---------- */}
            <span
              className={`relative hidden h-full flex-col overflow-hidden rounded-2xl p-4 ring-1 transition duration-300 md:flex lg:p-5 ${
                active
                  ? "bg-[#f7b928]/[0.09] ring-[#f7b928]/55"
                  : "bg-white/[0.035] ring-white/10 group-hover:bg-white/[0.06] group-hover:ring-white/20"
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                    active ? "bg-[#f7b928] text-[#071018]" : done ? "bg-[#33a137]/20 text-[#6fdc73]" : "bg-white/[0.07] text-white/80"
                  }`}
                >
                  <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
                </span>
                <span className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${active ? "text-[#f7b928]" : "text-white/60"}`}>
                  Step {pad(index + 1)}
                </span>
              </span>
              <span className="mt-4 block text-lg font-semibold tracking-tight text-white">{step.label}</span>
              <span className={`mt-1 block text-sm leading-relaxed ${active ? "text-white/80" : "text-white/65"}`}>{step.detail}</span>
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px]">
                {active && (
                  <motion.span
                    layoutId="construction-step-marker"
                    className="absolute inset-0 bg-[#f7b928]"
                    transition={{ type: "spring", stiffness: 260, damping: 32 }}
                  />
                )}
              </span>
            </span>
          </button>
        )
      })}

      <div
        style={{ order: activeIndex * 2 + 1 }}
        className="relative z-10 pb-4 pt-1 md:col-span-4 md:!order-last md:mt-5 md:p-0"
      >
        {children}
      </div>
    </div>
  )
}
