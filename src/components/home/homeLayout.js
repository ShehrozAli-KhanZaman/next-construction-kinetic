// Shared layout for the home page sections, so every panel has the same width, spacing,
// corners and heading style. Note: globals.css overrides Tailwind's max-w-3xl…7xl to
// "100% - 2rem", so the container uses an arbitrary value instead.

/** Outer <section>: same side padding and vertical rhythm for every home section. */
export const HOME_SECTION = "relative px-4 py-6 sm:px-6 sm:py-10"

/** Centred content width shared by all panels (1216px). */
export const HOME_CONTAINER = "relative mx-auto w-full max-w-[76rem]"

const PANEL_BASE = "relative overflow-hidden rounded-[28px] sm:rounded-[32px]"

/** Dark panel: plot finder, projects, construction. */
export const DARK_PANEL = `${PANEL_BASE} bg-gradient-to-br from-[#0f1c2e] via-[#0b1523] to-[#0a1814] ring-1 ring-white/10 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.75)]`

/** Light panel: the houses section, the one bright stop between dark panels. */
export const LIGHT_PANEL = `${PANEL_BASE} bg-gradient-to-br from-[#fff8ea] via-white to-[#eef5ff] text-slate-900 ring-1 ring-white/20 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.65)]`

/** Inner padding of a panel. */
export const PANEL_PADDING = "p-5 sm:p-10 lg:p-14"

/** Section heading (h2) size, same in every panel. */
export const HOME_HEADING = "text-3xl font-semibold leading-[1.1] tracking-tight sm:text-[2.6rem]"

/** Small label above a heading. */
export function Eyebrow({ icon: Icon, children, tone = "dark", className = "" }) {
  const colours =
    tone === "light"
      ? "bg-amber-100 text-amber-700 ring-amber-200/70"
      : "bg-[#f7b928]/10 text-[#f7b928] ring-[#f7b928]/25"
  return (
    <p
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.26em] ring-1 ${colours} ${className}`}>
      {Icon ? <Icon size={13} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </p>
  )
}

/** Soft colour glows in a panel's corners (decorative). */
export function PanelGlows({ tone = "dark" }) {
  return tone === "light" ? (
    <>
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-300/30 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-emerald-300/20 blur-3xl" aria-hidden="true" />
    </>
  ) : (
    <>
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#33a137]/15 blur-[100px]" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-[#f7b928]/10 blur-[110px]" aria-hidden="true" />
    </>
  )
}
