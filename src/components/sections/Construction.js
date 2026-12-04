"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import emailjs from "emailjs-com"
import Image from "next/image"
import {
  ArrowRight,
  BadgeDollarSign,
  Building2,
  Calculator,
  Check,
  Clock,
  Compass,
  Download,
  LayoutGrid,
  Paintbrush,
  RotateCcw,
} from "lucide-react"
import { FaChevronLeft, FaChevronRight } from "react-icons/fa"
import { useActiveSection } from "@/context/ActiveSectionContext"
import { layoutsImagesPdfs, steps, textSections } from "@/lib/utils"
import ProcessRail from "@/components/construction/ProcessRail"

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
  const [selectedFile, setSelectedFile] = useState("")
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

  const drawings = layoutFiles.filter((file) => /\.(jpg|jpeg|png|webp)$/i.test(file))
  const pdfs = layoutFiles.filter((file) => /\.pdf$/i.test(file))

  const pickFile = (file) => setSelectedFile(file)

  const openFile = () => {
    if (!selectedFile) return
    if (/\.pdf$/i.test(selectedFile)) {
      router.push(`/pdf-viewer?pdf=${encodeURIComponent(selectedFile)}`)
      return
    }
    window.open(selectedFile, "_blank", "noopener,noreferrer")
  }

  const downloadFile = () => {
    if (!selectedFile) return
    const link = document.createElement("a")
    link.href = selectedFile
    link.download = selectedFile.split("/").pop()
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const submitQuote = async (event) => {
    event.preventDefault()
    setQuoteStatus("sending")
    try {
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
    <section id="construction" className="relative px-4 py-20 text-white sm:px-6 sm:py-28">
      <div className="relative z-10 mx-auto w-full max-w-[1180px]">
        <motion.header
          className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.85, ease }}
        >
          <div>
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-[#f7b928]">
              <span aria-hidden="true" className="h-px w-8 bg-[#f7b928]/70" />
              Construction
            </p>
            <h2 className="mt-5 text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-[4.5rem]">
              Four steps, from the drawing{" "}
              <span className="text-white/40">to the price.</span>
            </h2>
          </div>
          <div className="lg:pb-2">
            <p className="max-w-md text-[15px] leading-relaxed text-white/60 sm:text-base">
              The same studio plans the house, builds the grey structure, finishes it, and sends the
              quotation. Follow the steps in order, or open the one you need.
            </p>
            <dl className="mt-7 grid grid-cols-3 border-y border-white/10">
              {FACTS.map((fact, index) => (
                <div
                  key={fact.label}
                  className={`py-4 ${index > 0 ? "border-l border-white/10 pl-4 sm:pl-5" : "pr-4"}`}
                >
                  <dt className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/40 sm:text-[11px]">
                    {fact.label}
                  </dt>
                  <dd className="mt-1.5 text-sm font-semibold tracking-tight text-white sm:text-lg">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </motion.header>

        <motion.div
          className="mt-14 sm:mt-20"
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
              className="overflow-hidden rounded-[24px] border border-white/10 bg-[#0a1119]/95 shadow-[0_30px_90px_rgba(0,0,0,0.35)] sm:rounded-[28px]"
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
                    setAuthority={(next) => {
                      setAuthority(next)
                      setSelectedFile("")
                    }}
                    size={size}
                    setSize={(next) => {
                      setSize(next)
                      setSelectedFile("")
                    }}
                    drawings={drawings}
                    pdfs={pdfs}
                    selectedFile={selectedFile}
                    pickFile={pickFile}
                    openFile={openFile}
                    downloadFile={downloadFile}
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

              <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-white/[0.015] px-4 py-3.5 sm:px-8 lg:px-10">
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-white/35">
                  Step {String(activeIndex + 1).padStart(2, "0")}
                  <span className="text-white/20"> / {String(VIEWS.length).padStart(2, "0")}</span>
                </p>
                <button
                  type="button"
                  onClick={() => goToStep(nextView.id)}
                  className="group inline-flex items-center gap-2 rounded-full py-1.5 pl-3 pr-1.5 text-sm font-medium text-white/75 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7b928]/70"
                >
                  <span className={`text-white/40 ${isLastStep ? "" : "hidden sm:inline"}`}>{isLastStep ? "Back to" : "Next"}</span>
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
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/70 sm:text-base">
          From the first drawing to handover, Realtor MFI plans the house, designs it, and builds it.
          Modern layouts, specified materials, and a team that stays on the site until the work is finished.
        </p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {PLAN_POINTS.map((point) => (
            <li
              key={point}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[13px] text-white/75"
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
            <p className="text-xs text-white/55">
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
            <FaChevronLeft size={12} />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next design"
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm"
          >
            <FaChevronRight size={12} />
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
                index === imageIndex ? "w-5 bg-[#f7b928]" : "w-1.5 bg-white/30"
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
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium tracking-wide text-white/80 backdrop-blur-sm">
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
                  : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/20 hover:text-white"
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
          <div className="mt-3 max-w-3xl space-y-3 text-[15px] leading-relaxed text-white/70">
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
                  <span className="w-6 shrink-0 text-xs font-medium tabular-nums text-white/30">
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
        <thead className="bg-white/[0.04] text-[11px] uppercase tracking-[0.14em] text-white/45">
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
                <td key={`${row[0]}-${index}`} className={`px-4 py-3.5 ${index === 0 ? "font-medium text-white" : "tabular-nums text-white/75"}`}>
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
      {data.note && <p className="text-[13px] leading-relaxed text-white/50 sm:col-span-2">{data.note}</p>}
    </div>
  )
}

function RateList({ title, rows }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-white/45">{title}</p>
      <ul className="mt-3 space-y-2">
        {rows.map((row) => (
          <li key={row[0]} className="flex items-center justify-between gap-3 border-t border-white/[0.06] pt-2 text-[15px] first:border-0 first:pt-0">
            <span className="text-white/75">{row[0]}</span>
            <span className="font-medium text-[#f7b928]">{row[1]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function LayoutsPanel({
  authority,
  setAuthority,
  size,
  setSize,
  drawings,
  pdfs,
  selectedFile,
  pickFile,
  openFile,
  downloadFile,
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {["DHA", "LDA"].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setAuthority(name)}
              className={`rounded-xl py-2.5 text-sm font-semibold transition ${
                authority === name
                  ? "bg-[#33a137] text-white"
                  : "bg-white/5 text-white/70 ring-1 ring-white/10"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSize(item)}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${
                size === item
                  ? "bg-white text-[#071018]"
                  : "bg-white/5 text-white/70 ring-1 ring-white/10"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <p className="text-[13px] text-white/45">
          {`${pdfs.length} drawing${pdfs.length === 1 ? "" : "s"} · ${authority} · ${size}`}
        </p>
      </div>

      <div className="min-w-0">
        {drawings.length > 0 && (
          <div className="mb-3 flex gap-2 overflow-x-auto">
            {drawings.slice(0, 8).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => pickFile(src)}
                aria-label={fileLabel(src)}
                className={`shrink-0 overflow-hidden rounded-lg ring-2 ${
                  selectedFile === src ? "ring-[#f7b928]" : "ring-transparent"
                }`}
              >
                <Image src={src} alt="" width={144} height={96} sizes="144px" className="h-20 w-28 object-cover sm:h-24 sm:w-36" />
              </button>
            ))}
          </div>
        )}

        {pdfs.length > 0 ? (
          <div className="grid gap-1.5 sm:grid-cols-2">
            {pdfs.map((file) => {
              const active = selectedFile === file
              return (
                <button
                  key={file}
                  type="button"
                  onClick={() => pickFile(file)}
                  className={`truncate rounded-xl border px-3.5 py-2.5 text-left text-[13px] transition ${
                    active
                      ? "border-[#33a137] bg-[#33a137]/15 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/75 hover:bg-white/[0.06]"
                  }`}
                >
                  {fileLabel(file)}
                </button>
              )
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-white/55">
            No {authority} drawings are listed for {size} yet.
          </p>
        )}

        {selectedFile && (
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openFile}
              className="rounded-full bg-[#33a137] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#f7b928] hover:text-[#071018]"
            >
              Open
            </button>
            <button
              type="button"
              onClick={downloadFile}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </button>
          </div>
        )}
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
        <p className="mt-1 max-w-sm text-sm text-white/65">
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
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-white/45">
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
            <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-white/45">
              Notes
            </span>
            <input
              name="notes"
              value={quote.notes}
              onChange={update}
              placeholder="Plot size, elevation, timeline"
              className="w-full rounded-xl border border-white/10 bg-[#0c1824] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#33a137]"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-white/45">
              Phone
            </span>
            <input
              type="tel"
              name="phone"
              required
              value={quote.phone}
              onChange={update}
              placeholder="03xx xxxxxxx"
              className="w-full rounded-xl border border-white/10 bg-[#0c1824] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#33a137]"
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
        <ul className="mt-3 space-y-3 text-sm text-white/75">
          <li>A cost built from your size, floors, and finish.</li>
          <li>Grey structure and finishing priced separately.</li>
          <li>A call back on the number you enter.</li>
        </ul>
      </aside>
    </form>
  )
}
