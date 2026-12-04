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
    <div className="relative flex flex-col md:grid md:grid-cols-4 md:gap-x-5 lg:gap-x-8">
      {/* Mobile spine */}
      <span
        aria-hidden="true"
        className="absolute bottom-6 left-[21px] top-6 w-px bg-gradient-to-b from-white/15 via-white/10 to-transparent md:hidden"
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
            className="group relative flex scroll-mt-24 items-start gap-4 rounded-2xl py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#f7b928]/70 md:!order-none md:block md:py-0"
          >
            {/* ---------- Mobile: numbered node + text ---------- */}
            <span
              className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-[13px] font-medium tabular-nums transition-all duration-300 md:hidden ${
                active
                  ? "border-[#33a137] bg-[#33a137] text-white shadow-[0_0_0_6px_rgba(51,161,55,0.14)]"
                  : done
                    ? "border-[#f7b928]/50 bg-[#070b12] text-[#f7b928]"
                    : "border-white/15 bg-[#070b12] text-white/50"
              }`}
            >
              {pad(index + 1)}
            </span>
            <span className="min-w-0 flex-1 pt-1.5 md:hidden">
              <span className={`block text-base font-semibold ${active ? "text-white" : "text-white/80"}`}>
                {step.label}
              </span>
              <span className="mt-0.5 block text-sm text-white/50">{step.line}</span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`mt-3 h-4 w-4 shrink-0 text-white/40 transition-transform duration-300 md:hidden ${
                active ? "rotate-180 text-[#f7b928]" : ""
              }`}
            />

            {/* ---------- md+: blueprint station ---------- */}
            <span aria-hidden="true" className="hidden items-center gap-3 md:flex">
              <span
                className={`relative h-3 w-3 shrink-0 rounded-full border transition-all duration-500 ${
                  active
                    ? "border-[#f7b928] bg-[#f7b928] shadow-[0_0_0_5px_rgba(247,185,40,0.15)]"
                    : done
                      ? "border-[#f7b928] bg-[#070b12]"
                      : "border-white/25 bg-[#070b12] group-hover:border-white/60"
                }`}
              />
              {!isLast && (
                <span className="relative -mr-5 h-px flex-1 overflow-hidden bg-white/10 lg:-mr-8">
                  <span
                    className="absolute inset-0 origin-left bg-gradient-to-r from-[#f7b928] to-[#f7b928]/50 transition-transform duration-700 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                    style={{ transform: `scaleX(${done ? 1 : 0})` }}
                  />
                </span>
              )}
            </span>

            <span
              className={`hidden font-extralight leading-none tracking-[-0.05em] tabular-nums transition-colors duration-500 md:mt-7 md:block md:text-[56px] lg:text-[76px] ${
                active ? "text-white" : done ? "text-white/30" : "text-white/[0.14] group-hover:text-white/35"
              }`}
            >
              {pad(index + 1)}
            </span>

            <span className="hidden md:mt-5 md:flex md:items-center md:gap-2">
              <Icon
                aria-hidden="true"
                className={`h-4 w-4 transition-colors ${active ? "text-[#f7b928]" : "text-white/35 group-hover:text-white/60"}`}
              />
              <span
                className={`text-lg font-semibold tracking-tight transition-colors ${
                  active ? "text-white" : "text-white/70 group-hover:text-white"
                }`}
              >
                {step.label}
              </span>
            </span>
            <span
              className={`hidden max-w-[26ch] text-sm leading-relaxed transition-colors md:mt-2 md:block md:min-h-[3.25rem] ${
                active ? "text-white/65" : "text-white/40 group-hover:text-white/55"
              }`}
            >
              {step.detail}
            </span>

            <span aria-hidden="true" className="relative mt-6 hidden h-0.5 overflow-hidden rounded-full bg-white/[0.06] md:block">
              <span className="absolute inset-0 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100" />
              {active && (
                <motion.span
                  layoutId="construction-step-marker"
                  className="absolute inset-0 bg-[#f7b928]"
                  transition={{ type: "spring", stiffness: 260, damping: 32 }}
                />
              )}
            </span>
          </button>
        )
      })}

      <div
        style={{ order: activeIndex * 2 + 1 }}
        className="relative z-10 pb-4 pt-1 md:col-span-4 md:!order-last md:mt-8 md:p-0"
      >
        {children}
      </div>
    </div>
  )
}
