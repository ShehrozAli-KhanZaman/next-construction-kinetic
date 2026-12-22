"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import Image from "next/image"
import {
  ArrowRight,
  BadgeDollarSign,
  Building2,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Download,
  FileText,
  LayoutGrid,
  Maximize2,
  Paintbrush,
  RotateCcw,
} from "lucide-react"
import { useActiveSection } from "@/context/ActiveSectionContext"
import { layoutsImagesPdfs, steps, textSections } from "@/lib/utils"
import ProcessRail from "@/components/construction/ProcessRail"
import { DARK_PANEL, Eyebrow, HOME_CONTAINER, HOME_HEADING, HOME_SECTION, PANEL_PADDING, PanelGlows } from "@/components/home/homeLayout"

const VIEWS = [
  {
    id: "plan",
    label: "Plan",
    line: "Drawings and the studio",
    detail: "The studio draws the layout and the elevation of your house.",
    icon: Compass,
  },
  {
    id: "process",
    label: "Process",
    line: "Time, cost, and steps",
    detail: "Build time, rates per square foot, and the order of the work.",
    icon: Building2,
  },
  {
    id: "layouts",
    label: "Layouts",
    line: "DHA and LDA plans",
    detail: "Approved plans for 5 Marla, 10 Marla, and 1 Kanal plots.",
    icon: LayoutGrid,
  },
  {
    id: "quote",
    label: "Quote",
    line: "A price for your house",
    detail: "Your size, floors, and finish, priced and sent back to you.",
    icon: Calculator,
  },
]

const STAGE_ID = "construction-stage"
const ease = [0.22, 1, 0.36, 1]

// Headline figures, read from the same data the Process step shows.
const FACTS = (() => {
  const duration = textSections.find((item) => item.id === "duration")?.description
  const cost = textSections.find((item) => item.id === "cost")?.description
  const greyWeeks = (duration?.rows || []).map((row) => parseInt(row[1], 10)).filter(Boolean)
  const greyRates = (cost?.rates?.grayStructure || [])
    .map((row) => parseInt(String(row[1]).replace(/[^\d]/g, ""), 10))
    .filter(Boolean)
  return [
    {
      label: "Grey structure",
      value: greyWeeks.length ? `${Math.min(...greyWeeks)}–${Math.max(...greyWeeks)} wks` : "—",
    },
    {
      label: "Rates from",
      value: greyRates.length ? `Rs ${Math.min(...greyRates).toLocaleString("en-US")}/sqft` : "—",
    },
    { label: "Plans for", value: "DHA · LDA" },
  ]
})()

const PLAN_IMAGES = [
  "/images/Maps/Kanal/DHA/E-DHA-1K-1.jpg",
  "/images/Maps/Kanal/DHA/E-DHA-1K-2.jpg",
  "/images/Maps/Kanal/DHA/E-DHA-1K-3.jpg",
]

const PROCESS_TOPICS = [
  { id: "duration", label: "Time", icon: Clock },
  { id: "cost", label: "Cost", icon: BadgeDollarSign },
  { id: "grey", label: "Grey", icon: Building2 },
  { id: "finishing", label: "Finish", icon: Paintbrush },
]

const QUOTE_FIELDS = [
  {
    label: "House Size",
    name: "houseSize",
    options: ["3 Marla", "5 Marla", "8 Marla", "10 Marla", "1 Kanal", "2 Kanal"],
  },
  {
    label: "Location",
    name: "location",
    options: ["DHA", "LDA", "Bahria Town", "Gulberg", "Cooperative society"],
  },
  {
    label: "Floors",
    name: "floors",
    options: ["1 Floor", "2 Floors", "3 Floors", "4 Floors"],
  },
  {
    label: "Beds",
    name: "beds",
    options: ["2 Beds", "3 Beds", "4 Beds", "5 Beds", "6 Beds", "7 Beds", "8 Beds", "9 Beds", "10 Beds"],
  },
  {
    label: "Baths",
    name: "baths",
    options: ["2 Baths", "3 Baths", "4 Baths", "5 Baths"],
  },
  {
    label: "Kitchens",
    name: "kitchens",
    options: ["1 Kitchen", "2 Kitchens", "3 Kitchens"],
  },
  {
    label: "Type",
    name: "type",
    options: ["Single Family", "Duplex"],
  },
  {
    label: "Finishing",
    name: "finishings",
    options: ["Basic", "Standard", "Premium", "Luxury"],
  },
]

const SIZES = ["5 Marla", "10 Marla", "1 Kanal"]

function fileLabel(path) {
  return decodeURIComponent(path.split("/").pop() || path)
    .replace(/\.pdf$/i, "")
    .replace(/[-_]+/g, " ")
}

function optionValue(label) {
  return label.toLowerCase().replace(/\s/g, "-")
}

export default function Construction() {
  const router = useRouter()
  const { constructionView, setConstructionView } = useActiveSection()

  const view = VIEWS.some((item) => item.id === constructionView)
    ? constructionView
    : "plan"

  const [planImage, setPlanImage] = useState(0)
  const [topicId, setTopicId] = useState("duration")
  const [showBrief, setShowBrief] = useState(false)
  const [authority, setAuthority] = useState("DHA")
  const [size, setSize] = useState("5 Marla")
  const [quote, setQuote] = useState({
    houseSize: "",
    location: "dha",
    floors: "1-floor",
    beds: "2-beds",
    baths: "2-baths",
    kitchens: "1-kitchen",
    type: "single-family",
    finishings: "basic",
    notes: "",
    phone: "",
  })
  const [quoteStatus, setQuoteStatus] = useState("idle")

  const topic = textSections.find((item) => item.id === topicId) || textSections[0]
  const stepKey = topicId === "grey" || topicId === "finishing" ? topicId : null
  const briefParagraphs =
    typeof topic.description === "string"
      ? topic.description.split("\n").map((line) => line.trim()).filter(Boolean)
      : []

  const layoutFiles = useMemo(() => {
    const layout = layoutsImagesPdfs.find((item) => item.size === size)
    if (!layout) return []
    return authority === "DHA" ? layout.imagesDHAPdf : layout.imagesLDAPdf
  }, [authority, size])

  const openPdf = (file) => router.push(`/pdf-viewer?pdf=${encodeURIComponent(file)}`)

  const submitQuote = async (event) => {
    event.preventDefault()
    setQuoteStatus("sending")
    try {
      // Loaded only when someone sends a quote, so it isn't in every visitor's download.
      const { default: emailjs } = await import("emailjs-com")
      await emailjs.send(
        "service_nar3pyc",
        "template_9gbai9h",
        quote,
        "OPtAKYuroNBRiNBLT"
      )
      setQuoteStatus("sent")
    } catch (error) {
      console.error("Email send error:", error)
      setQuoteStatus("error")
    }
  }

  const activeIndex = VIEWS.findIndex((item) => item.id === view)
  const nextView = VIEWS[(activeIndex + 1) % VIEWS.length]
  const isLastStep = activeIndex === VIEWS.length - 1

  // Moving on from the bottom of a long panel: bring the new step's heading into view.
  const goToStep = (id) => {
    setConstructionView(id)
    window.requestAnimationFrame(() => {
      const target = document.getElementById(`construction-step-${id}`)
      if (!target) return
      const { top } = target.getBoundingClientRect()
      if (top < 72 || top > window.innerHeight * 0.6) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
      }
    })
  }

  return (
    <section id="construction" className={`${HOME_SECTION} text-white`}>
      <div className={`${HOME_CONTAINER} ${DARK_PANEL}`}>
        <PanelGlows />
        <div className={`relative ${PANEL_PADDING}`}>
        <motion.header
          className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.85, ease }}
        >
          <div>
            <Eyebrow icon={Building2}>Construction</Eyebrow>
            <h2 className={`mt-5 ${HOME_HEADING}`}>
              Four steps, from the drawing{" "}
              <span className="text-[#f7b928]">to the price.</span>
            </h2>
          </div>
          <div className="lg:pb-2">
            <p className="max-w-md text-[15px] leading-relaxed text-white/75 sm:text-base">
              The same studio plans the house, builds the grey structure, finishes it, and sends the
              quotation. Follow the steps in order, or open the one you need.
            </p>
            <dl className="mt-7 grid grid-cols-3 divide-x divide-white/10 rounded-2xl bg-white/[0.04] ring-1 ring-white/10">
              {FACTS.map((fact, index) => (
                <div
                  key={fact.label}
                  className="px-3 py-4 sm:px-5"
                >
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60 sm:text-[11px]">
                    {fact.label}
                  </dt>
                  <dd className="mt-1.5 text-[13px] font-semibold sm:whitespace-nowrap tracking-tight text-white sm:text-base">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </motion.header>

        <motion.div
          className="mt-10 sm:mt-14"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.85, delay: 0.08, ease }}
        >
          <ProcessRail steps={VIEWS} activeId={view} onSelect={setConstructionView} stageId={STAGE_ID}>
            <div
              id={STAGE_ID}
              role="region"
              aria-labelledby={`construction-step-${view}`}
              className="overflow-hidden rounded-[18px] border border-white/10 bg-[#07101a]/80 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.7)] sm:rounded-[20px]"
            >
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease }}
                className="min-w-0 p-4 sm:p-8 lg:p-10"
              >
                {view === "plan" && (
                  <PlanPanel
                    imageIndex={planImage}
                    setImageIndex={setPlanImage}
                  />
                )}
                {view === "process" && (
                  <ProcessPanel
                    topic={topic}
                    topicId={topicId}
                    setTopicId={(id) => {
                      setTopicId(id)
                      setShowBrief(false)
                    }}
                    stepKey={stepKey}
                    briefParagraphs={briefParagraphs}
                    showBrief={showBrief}
                    setShowBrief={setShowBrief}
                  />
                )}
                {view === "layouts" && (
                  <LayoutsPanel
                    authority={authority}
                    setAuthority={setAuthority}
                    size={size}
                    setSize={setSize}
                    files={layoutFiles}
                    onOpenPdf={openPdf}
                    onQuote={() => goToStep("quote")}
                  />
                )}
                {view === "quote" && (
                  <QuotePanel
                    quote={quote}
                    setQuote={setQuote}
                    status={quoteStatus}
                    onSubmit={submitQuote}
                    onReset={() => setQuoteStatus("idle")}
                  />
                )}
              </motion.div>

              <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-white/[0.03] px-4 py-3.5 sm:px-8 lg:px-10">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
                  Step {String(activeIndex + 1).padStart(2, "0")}
                  <span className="text-white/40"> / {String(VIEWS.length).padStart(2, "0")}</span>
                </p>
                <button
                  type="button"
                  onClick={() => goToStep(nextView.id)}
                  className="group inline-flex items-center gap-2 rounded-full py-1.5 pl-3 pr-1.5 text-sm font-semibold text-white/85 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7b928]/70"
                >
                  <span className={`text-white/60 ${isLastStep ? "" : "hidden sm:inline"}`}>{isLastStep ? "Back to" : "Next"}</span>
                  <span>{nextView.label}</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.07] text-[#f7b928] transition group-hover:bg-[#f7b928] group-hover:text-[#071018]">
                    {isLastStep ? (
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    )}
                  </span>
                </button>
              </div>
            </div>
          </ProcessRail>
        </motion.div>
        </div>
      </div>
    </section>
  )
}

const PLAN_POINTS = ["Modern layouts", "Specified materials", "On site until handover"]

function PlanPanel({ imageIndex, setImageIndex }) {
  const next = () => setImageIndex((current) => (current + 1) % PLAN_IMAGES.length)
  const prev = () =>
    setImageIndex((current) => (current - 1 + PLAN_IMAGES.length) % PLAN_IMAGES.length)

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12">
      <div>
        <h3 className="text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] sm:text-4xl">
          Plan. Design. Build.
        </h3>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/75 sm:text-base">
          From the first drawing to handover, Realtor MFI plans the house, designs it, and builds it.
          Modern layouts, specified materials, and a team that stays on the site until the work is finished.
        </p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {PLAN_POINTS.map((point) => (
            <li
              key={point}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[13px] text-white/85"
            >
              <Check className="h-3.5 w-3.5 text-[#33a137]" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
          <Image
            src="/images/Logo/Ceo.jpg"
            alt="Muhammad Farhan Ilyas"
            width={48}
            height={48}
            className="h-12 w-12 rounded-full object-cover ring-2 ring-[#f7b928]/70"
          />
          <div>
            <p className="text-sm font-semibold">Muhammad Farhan Ilyas</p>
            <p className="text-xs text-white/65">
              MBA LUMS <span className="text-[#f7b928]">· CEO, Realtor MFI</span>
            </p>
          </div>
        </div>
      </div>

      <div>
        {/* Phones and tablets: one drawing at a time */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 lg:hidden">
          <Image
            src={PLAN_IMAGES[imageIndex]}
            alt={`House design ${imageIndex + 1}`}
            fill
            sizes="(min-width: 768px) 700px, 100vw"
            className="object-cover"
          />
          <button
            type="button"
            onClick={prev}
            aria-label="Previous design"
            className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next design"
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm"
          >
            <ChevronRight size={16} />
          </button>
        </div>
        <div className="mt-3 flex justify-center gap-1.5 lg:hidden">
          {PLAN_IMAGES.map((src, index) => (
            <button
              key={src}
              type="button"
              aria-label={`Design ${index + 1}`}
              onClick={() => setImageIndex(index)}
              className={`h-1.5 rounded-full transition-all ${
                index === imageIndex ? "w-5 bg-[#f7b928]" : "w-1.5 bg-white/45"
              }`}
            />
          ))}
        </div>

        {/* Desktop: a composed set of three elevations */}
        <div className="hidden h-[340px] gap-3 lg:grid lg:grid-cols-[1.35fr_1fr] lg:grid-rows-2">
          {PLAN_IMAGES.map((src, index) => (
            <div
              key={src}
              className={`group relative overflow-hidden rounded-2xl ring-1 ring-white/10 ${
                index === 0 ? "row-span-2" : ""
              }`}
            >
              <Image
                src={src}
                alt={`House design ${index + 1}`}
                fill
                sizes={index === 0 ? "420px" : "300px"}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium tracking-wide text-white/90 backdrop-blur-sm">
                Elevation {String(index + 1).padStart(2, "0")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ProcessPanel({
  topic,
  topicId,
  setTopicId,
  stepKey,
  briefParagraphs,
  showBrief,
  setShowBrief,
}) {
  return (
    <div className="grid gap-6 md:grid-cols-[176px_minmax(0,1fr)] lg:gap-10">
      <div className="grid grid-cols-2 gap-2 md:flex md:flex-col" role="group" aria-label="Process topics">
        {PROCESS_TOPICS.map((item) => {
          const Icon = item.icon
          const active = topicId === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setTopicId(item.id)}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition md:w-full ${
                active
                  ? "border-[#f7b928]/60 bg-[#f7b928]/[0.12] text-[#f7b928]"
                  : "border-white/10 bg-white/[0.04] text-white/80 hover:border-white/20 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </button>
          )
        })}
      </div>

      <div className="min-w-0">
        <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{topic.title}</h3>
        {topicId === "duration" && <DurationTable data={topic.description} />}
        {topicId === "cost" && <CostTable data={topic.description} />}
        {briefParagraphs.length > 0 && (
          <div className="mt-3 max-w-3xl space-y-3 text-[15px] leading-relaxed text-white/75">
            <p>{briefParagraphs[0]}</p>
            {showBrief &&
              briefParagraphs.slice(1).map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            {briefParagraphs.length > 1 && (
              <button
                type="button"
                onClick={() => setShowBrief((open) => !open)}
                className="text-sm font-semibold text-[#f7b928] hover:underline"
              >
                {showBrief ? "Show less" : "Read the full brief"}
              </button>
            )}
          </div>
        )}
        {stepKey && (
          <ol className="mt-6 grid gap-x-8 border-t border-white/10 sm:grid-cols-2">
            {steps[stepKey].map((step, index) => {
              const Icon = step.icon
              return (
                <li
                  key={step.title}
                  className="flex items-center gap-3 border-b border-white/[0.07] py-3"
                >
                  <span className="w-6 shrink-0 text-xs font-semibold tabular-nums text-white/55">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {Icon ? <Icon className="h-4 w-4 shrink-0 text-[#33a137]" aria-hidden="true" /> : null}
                  <span className="text-sm leading-snug text-white/85">{step.title}</span>
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </div>
  )
}

function DurationTable({ data }) {
  if (!data?.rows) return null
  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
      <table className="w-full text-left text-[15px]">
        <thead className="bg-white/[0.05] text-[11px] uppercase tracking-[0.14em] text-white/65">
          <tr>
            {data.headers.map((header) => (
              <th key={header || "size"} className="px-4 py-3 font-medium">
                {header || "Size"}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => (
            <tr key={row[0]} className="border-t border-white/10">
              {row.map((cell, index) => (
                <td key={`${row[0]}-${index}`} className={`px-4 py-3.5 ${index === 0 ? "font-medium text-white" : "tabular-nums text-white/80"}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CostTable({ data }) {
  if (!data?.rates) return null
  return (
    <div className="mt-5 grid gap-3 sm:grid-cols-2">
      <RateList title="Grey structure" rows={data.rates.grayStructure} />
      <RateList title="Finishing, from" rows={data.rates.finishing} />
      {data.note && <p className="text-[13px] leading-relaxed text-white/65 sm:col-span-2">{data.note}</p>}
    </div>
  )
}

function RateList({ title, rows }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-white/65">{title}</p>
      <ul className="mt-3 space-y-2">
        {rows.map((row) => (
          <li key={row[0]} className="flex items-center justify-between gap-3 border-t border-white/[0.06] pt-2 text-[15px] first:border-0 first:pt-0">
            <span className="text-white/80">{row[0]}</span>
            <span className="font-medium text-[#f7b928]">{row[1]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Readable names for the drawing files, e.g. "DHALHR-10M-GF.pdf" -> "Ground floor plan".
function planName(path) {
  const base = decodeURIComponent(path.split("/").pop() || path).replace(/\.pdf$/i, "")
  const upper = base.toUpperCase()
  let match
  if (/-GF$/.test(upper)) return { title: "Ground floor plan", note: "Full layout" }
  if (/-FF$/.test(upper)) return { title: "First floor plan", note: "Full layout" }
  if ((match = upper.match(/-(\d+)OPTION$/))) return { title: `${match[1]} options in one file`, note: "Comparison sheet" }
  if ((match = upper.match(/-(\d+)X(\d+)-(\d+)$/))) return { title: `${match[1]}×${match[2]} ft plot`, note: `Plan ${match[3]}` }
  if ((match = upper.match(/-OP(\d+)$/))) return { title: `Option ${match[1]}`, note: "Floor plan" }
  if (/DRAWINGS/.test(upper)) return { title: "Complete drawing set", note: "All floors" }
  return { title: fileLabel(path), note: "Drawing" }
}

function downloadFile(file) {
  const link = document.createElement("a")
  link.href = file
  link.download = file.split("/").pop()
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function Segmented({ label, options, value, onChange }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full bg-white/[0.06] p-1 ring-1 ring-white/10">
      {options.map((option) => {
        const active = option === value
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7b928]/70 ${
              active ? "bg-white text-[#071018] shadow" : "text-white/75 hover:text-white"
            }`}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}

function ElevationViewer({ images, size }) {
  const [index, setIndex] = useState(0)
  const current = images[Math.min(index, images.length - 1)]
  const go = (step) => setIndex((i) => (i + step + images.length) % images.length)

  return (
    <div>
      <div className="group relative aspect-[5/4] overflow-hidden rounded-2xl bg-[#0c1726] ring-1 ring-white/10">
        <Image
          key={current}
          src={current}
          alt={`${size} house elevation ${index + 1}`}
          fill
          sizes="(min-width: 1024px) 560px, 100vw"
          className="object-cover"
        />
        <span className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          Elevation {index + 1} / {images.length}
        </span>
        <a
          href={current}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black/75"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" /> Full size
        </a>
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous elevation"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#071018] shadow-lg transition hover:bg-[#f7b928]"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next elevation"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#071018] shadow-lg transition hover:bg-[#f7b928]"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}
        <p className="absolute bottom-3 left-4 text-sm font-semibold text-white">{size} · front elevation</p>
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show elevation ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={`relative h-14 w-16 shrink-0 overflow-hidden rounded-lg ring-2 transition sm:h-16 sm:w-20 ${
                i === index ? "ring-[#f7b928]" : "opacity-70 ring-transparent hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function LayoutsPanel({ authority, setAuthority, size, setSize, files, onOpenPdf, onQuote }) {
  const images = files.filter((file) => /\.(jpg|jpeg|png|webp)$/i.test(file))
  const plans = files
    .filter((file) => /\.pdf$/i.test(file))
    .map((file) => ({ file, ...planName(file) }))
    // Keep related plans together: "Option 1, 2, 3", then "30×75 ft plot, Plan 1, 2, 3", and so on.
    .sort((x, y) => x.title.localeCompare(y.title, "en", { numeric: true }) || x.note.localeCompare(y.note, "en", { numeric: true }))

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">Approved house layouts</h3>
          <p className="mt-1.5 text-[15px] text-white/75">
            Ready designs for {authority} plots. Look through them, open any plan, or download it.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Segmented label="Authority" options={["DHA", "LDA"]} value={authority} onChange={setAuthority} />
          <Segmented label="Plot size" options={SIZES} value={size} onChange={setSize} />
        </div>
      </div>

      <div className={`mt-6 grid gap-6 ${images.length ? "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-8" : ""}`}>
        {images.length > 0 && <ElevationViewer key={`${authority}-${size}`} images={images} size={size} />}

        <div className="min-w-0">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-white">Floor plans</p>
            <span className="rounded-full bg-white/[0.07] px-2.5 py-0.5 text-xs font-semibold text-white/75">
              {plans.length} PDF{plans.length === 1 ? "" : "s"}
            </span>
          </div>

          {plans.length > 0 ? (
            <ul className={`mt-3 grid gap-2 ${images.length ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
              {plans.map(({ file, title, note }) => (
                <li
                  key={file}
                  className="group flex items-center gap-3 rounded-xl bg-white/[0.04] p-2.5 pr-2 ring-1 ring-white/10 transition hover:bg-white/[0.07] hover:ring-white/20"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f7b928]/15 text-[#f7b928]">
                    <FileText className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <button type="button" onClick={() => onOpenPdf(file)} className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-sm font-semibold text-white">{title}</span>
                    <span className="block text-xs text-white/65">
                      {note} · {authority} {size}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPdf(file)}
                    className="hidden rounded-full bg-white/[0.08] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#33a137] sm:inline-flex"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadFile(file)}
                    aria-label={`Download ${title}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3 rounded-xl border border-dashed border-white/20 px-4 py-8 text-center">
              <p className="text-sm font-semibold text-white">No {authority} plans for {size} yet</p>
              <p className="mt-1 text-sm text-white/70">We can draw one for your plot. Ask for a quote below.</p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#33a137]/15 to-[#f7b928]/10 p-4 ring-1 ring-white/10">
            <div>
              <p className="text-sm font-semibold text-white">Need a custom layout?</p>
              <p className="text-xs text-white/70">Tell us your plot and we&apos;ll design and price it.</p>
            </div>
            <button
              type="button"
              onClick={onQuote}
              className="group inline-flex items-center gap-1.5 rounded-full bg-[#33a137] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#f7b928] hover:text-[#071018]"
            >
              Get a quote
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function QuotePanel({ quote, setQuote, status, onSubmit, onReset }) {
  const update = (event) => {
    const { name, value } = event.target
    setQuote((current) => ({ ...current, [name]: value }))
  }

  if (status === "sent") {
    return (
      <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#33a137]/20 text-[#7dffa2]">
          <Check className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold">Request sent</h3>
        <p className="mt-1 max-w-sm text-sm text-white/75">
          We will reply with a quotation based on the size, finish, and location you entered.
        </p>
        <button
          type="button"
          onClick={onReset}
          className="mt-4 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold"
        >
          Send another
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-10">
      <div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {QUOTE_FIELDS.map((field) => (
            <label key={field.name} className="block">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65">
                {field.label}
              </span>
              <select
                name={field.name}
                value={quote[field.name]}
                onChange={update}
                required={field.name === "houseSize"}
                className="w-full rounded-xl border border-white/10 bg-[#0c1824] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#33a137]"
              >
                <option value="">{field.name === "houseSize" ? "Select" : "Select"}</option>
                {field.options.map((option) => (
                  <option key={option} value={optionValue(option)}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65">
              Notes
            </span>
            <input
              name="notes"
              value={quote.notes}
              onChange={update}
              placeholder="Plot size, elevation, timeline"
              className="w-full rounded-xl border border-white/10 bg-[#0c1824] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-white/45 focus:border-[#33a137]"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65">
              Phone
            </span>
            <input
              type="tel"
              name="phone"
              required
              value={quote.phone}
              onChange={update}
              placeholder="03xx xxxxxxx"
              className="w-full rounded-xl border border-white/10 bg-[#0c1824] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-white/45 focus:border-[#33a137]"
            />
          </label>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <button
            type="submit"
            disabled={status === "sending"}
            className="rounded-full bg-[#33a137] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#f7b928] hover:text-[#071018] disabled:opacity-60"
          >
            {status === "sending" ? "Sending…" : "Get quotation"}
          </button>
          {status === "error" && (
            <p className="text-xs text-red-300">Could not send. Try again in a moment.</p>
          )}
        </div>
      </div>
      <aside className="hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5 lg:block">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f7b928]">
          What you get
        </p>
        <ul className="mt-3 space-y-3 text-sm text-white/80">
          <li>A cost built from your size, floors, and finish.</li>
          <li>Grey structure and finishing priced separately.</li>
          <li>A call back on the number you enter.</li>
        </ul>
      </aside>
    </form>
  )
}
