// Shared layout for the home page sections, so every panel has the same width, spacing,
// corners and heading style. Note: globals.css overrides Tailwind's max-w-3xl…7xl to
// "100% - 2rem", so the container uses an arbitrary value instead.

/** Outer <section>: same side padding and vertical rhythm for every home section. */
export const HOME_SECTION = "relative px-4 py-6 sm:px-6 sm:py-10"

/** Centred content width shared by all panels (1216px). */
export const HOME_CONTAINER = "relative mx-auto w-full max-w-[76rem]"

// One corner radius for every panel. Dark panels get a brighter top edge so their corners read
// as clearly as the light panel's against the dark page.
const PANEL_BASE = "relative overflow-hidden rounded-[24px] sm:rounded-[28px]"

/** Dark panel: plot finder, projects, construction. */
export const DARK_PANEL = `${PANEL_BASE} bg-gradient-to-br from-[#111f33] via-[#0c1726] to-[#0b1a17] ring-1 ring-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_40px_120px_-40px_rgba(0,0,0,0.8)]`

/** Light panel: the houses section, the one bright stop between dark panels. */
export const LIGHT_PANEL = `${PANEL_BASE} bg-gradient-to-br from-[#fbf5e9] via-[#f7f8fa] to-[#e9f0f8] text-slate-900 ring-1 ring-white/[0.14] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)]`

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

/** Soft colour glows in a panel's corners (decorative). Plain gradients, no blur filter: they look
 *  the same but cost nothing to repaint while scrolling. */
export function PanelGlows({ tone = "dark" }) {
  const image =
    tone === "light"
      ? "radial-gradient(420px circle at 100% 0%, rgba(252,211,77,0.30), transparent 70%), radial-gradient(420px circle at 0% 100%, rgba(110,231,183,0.18), transparent 70%)"
      : "radial-gradient(460px circle at 0% 0%, rgba(51,161,55,0.16), transparent 70%), radial-gradient(460px circle at 85% 100%, rgba(247,185,40,0.10), transparent 70%)"
  return <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: image }} aria-hidden="true" />
}

/** Primary call-to-action pill, same shape in every section. */
export const CTA_BASE =
  "group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7b928]/70"
