"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import emailjs from "emailjs-com"
import {
  BadgeDollarSign,
  Building2,
  Calculator,
  Check,
  Clock,
  Compass,
  Download,
  LayoutGrid,
  Paintbrush,
} from "lucide-react"
import { FaArrowDown, FaArrowUp, FaChevronLeft, FaChevronRight } from "react-icons/fa"
import { useActiveSection } from "@/context/ActiveSectionContext"
import { layoutsImagesPdfs, steps, textSections } from "@/lib/utils"

const VIEWS = [
  { id: "plan", label: "Plan", icon: Compass },
  { id: "process", label: "Process", icon: Building2 },
  { id: "layouts", label: "Layouts", icon: LayoutGrid },
  { id: "quote", label: "Quote", icon: Calculator },
]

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

function holdSectionScroll(event) {
  const el = event.currentTarget
  if (el.scrollHeight <= el.clientHeight + 4) return
  if (event.type !== "wheel") {
    event.stopPropagation()
    return
  }
  const atTop = el.scrollTop <= 0
  const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 4
  if ((event.deltaY < 0 && !atTop) || (event.deltaY > 0 && !atBottom)) {
    event.stopPropagation()
  }
}

export default function Construction() {
  const router = useRouter()
  const {
    activeSection,
    setActiveSection,
    setScrollDirection,
    constructionView,
    setConstructionView,
  } = useActiveSection()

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

  const goToSection = (next) => {
    setScrollDirection(next > activeSection ? "down" : "up")
    setActiveSection(next)
  }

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

  return (
    <section className="relative h-full w-full overflow-hidden text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(51,161,55,0.16),transparent_42%),radial-gradient(ellipse_at_bottom_right,rgba(247,185,40,0.12),transparent_36%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col px-3 pb-4 pt-[4.25rem] sm:px-5 sm:pt-20">
        <div className="mb-3 flex flex-col gap-3 sm:mb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#f7b928]">
              Construction
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
              Plan, build, and price in one place
            </h2>
          </div>
          <div className="flex gap-1.5 overflow-x-auto">
            {VIEWS.map((item) => {
              const Icon = item.icon
              const active = view === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setConstructionView(item.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "border-[#33a137] bg-[#33a137] text-white"
                      : "border-white/15 bg-white/5 text-white/80 hover:bg-white/10"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="min-h-0 flex-1">
        <div
          className="max-h-full overflow-y-auto rounded-2xl border border-white/10 bg-[#071018]/75 p-3 shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-md touch-auto sm:p-4"
          onWheel={holdSectionScroll}
          onTouchStart={holdSectionScroll}
          onTouchEnd={holdSectionScroll}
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
        </div>
        </div>

        <div className="mt-3 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => goToSection(Math.max(0, activeSection - 1))}
            disabled={activeSection <= 0}
            aria-label="Previous section"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 disabled:opacity-40"
          >
            <FaArrowUp size={16} />
          </button>
          <button
            type="button"
            onClick={() => goToSection(activeSection + 1)}
            disabled={activeSection >= 2}
            aria-label="Next section"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 disabled:opacity-40"
          >
            <FaArrowDown size={16} />
          </button>
        </div>
      </div>
    </section>
  )
}

function PlanPanel({ imageIndex, setImageIndex }) {
  const next = () => setImageIndex((current) => (current + 1) % PLAN_IMAGES.length)
  const prev = () =>
    setImageIndex((current) => (current - 1 + PLAN_IMAGES.length) % PLAN_IMAGES.length)

  return (
    <div className="grid h-full gap-4 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-white/45">
          01 — Studio
        </p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Plan. Design. Build.
        </h3>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75 sm:text-[15px]">
          From the first drawing to handover, Realtor MFI plans the house, designs it, and builds it.
          Modern layouts, specified materials, and a team that stays on the site until the work is finished.
        </p>
        <div className="mt-5 flex items-center gap-3">
          <img
            src="/images/Logo/Ceo.jpg"
            alt="Muhammad Farhan Ilyas"
            className="h-12 w-12 rounded-full object-cover ring-2 ring-[#f7b928]/70"
          />
          <div>
            <p className="text-sm font-semibold">Muhammad Farhan Ilyas</p>
            <p className="text-xs text-white/60">
              MBA LUMS <span className="text-[#f7b928]">· CEO, Realtor MFI</span>
            </p>
          </div>
        </div>
      </div>

      <div>
        <div className="relative overflow-hidden rounded-xl border border-white/10 lg:hidden">
          <img
            src={PLAN_IMAGES[imageIndex]}
            alt={`House design ${imageIndex + 1}`}
            className="h-40 w-full object-cover sm:h-52"
          />
          <button
            type="button"
            onClick={prev}
            aria-label="Previous design"
            className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/55"
          >
            <FaChevronLeft size={12} />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next design"
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/55"
          >
            <FaChevronRight size={12} />
          </button>
        </div>
        <div className="mt-2 flex justify-center gap-1.5 lg:hidden">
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
        <div className="hidden gap-2 lg:grid lg:grid-cols-3">
          {PLAN_IMAGES.map((src, index) => (
            <motion.img
              key={src}
              src={src}
              alt={`House design ${index + 1}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="h-56 w-full rounded-xl object-cover ring-1 ring-white/10"
            />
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
    <div className="grid gap-4 md:grid-cols-[148px_1fr]">
      <div className="flex gap-2 overflow-x-auto md:flex-col md:overflow-visible">
        {PROCESS_TOPICS.map((item) => {
          const Icon = item.icon
          const active = topicId === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTopicId(item.id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition md:w-full ${
                active
                  ? "border-[#f7b928]/70 bg-[#f7b928]/15 text-[#f7b928]"
                  : "border-white/10 bg-white/5 text-white/75 hover:bg-white/10"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          )
        })}
      </div>

      <div>
        <h3 className="text-lg font-semibold">{topic.title}</h3>
        {topicId === "duration" && <DurationTable data={topic.description} />}
        {topicId === "cost" && <CostTable data={topic.description} />}
        {briefParagraphs.length > 0 && (
          <div className="mt-2 space-y-2 text-sm leading-relaxed text-white/75">
            <p>{briefParagraphs[0]}</p>
            {showBrief &&
              briefParagraphs.slice(1).map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            {briefParagraphs.length > 1 && (
              <button
                type="button"
                onClick={() => setShowBrief((open) => !open)}
                className="text-xs font-semibold text-[#f7b928]"
              >
                {showBrief ? "Show less" : "Read the full brief"}
              </button>
            )}
          </div>
        )}
        {stepKey && (
          <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {steps[stepKey].map((step) => {
              const Icon = step.icon
              return (
                <div
                  key={step.title}
                  className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2"
                >
                  {Icon ? <Icon className="h-3.5 w-3.5 shrink-0 text-[#33a137]" /> : null}
                  <span className="text-[11px] leading-tight text-white/80">{step.title}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function DurationTable({ data }) {
  if (!data?.rows) return null
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-white/10">
      <table className="w-full text-left text-sm">
        <thead className="bg-white/5 text-[11px] uppercase tracking-wide text-white/50">
          <tr>
            {data.headers.map((header) => (
              <th key={header || "size"} className="px-3 py-2 font-medium">
                {header || "Size"}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => (
            <tr key={row[0]} className="border-t border-white/10">
              {row.map((cell, index) => (
                <td key={`${row[0]}-${index}`} className="px-3 py-2.5 text-white/85">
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
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <RateList title="Grey structure" rows={data.rates.grayStructure} />
      <RateList title="Finishing, from" rows={data.rates.finishing} />
      {data.note && <p className="text-xs leading-relaxed text-white/55 sm:col-span-2">{data.note}</p>}
    </div>
  )
}

function RateList({ title, rows }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-white/45">{title}</p>
      <ul className="mt-2 space-y-1.5">
        {rows.map((row) => (
          <li key={row[0]} className="flex items-center justify-between gap-3 text-sm">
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
    <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {["DHA", "LDA"].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setAuthority(name)}
              className={`rounded-lg py-2 text-sm font-semibold ${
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
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                size === item
                  ? "bg-white text-[#071018]"
                  : "bg-white/5 text-white/70 ring-1 ring-white/10"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <p className="text-xs text-white/45">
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
                <img src={src} alt="" className="h-16 w-24 object-cover sm:h-20 sm:w-28" />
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
                  className={`truncate rounded-lg border px-3 py-2 text-left text-xs ${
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
              className="rounded-lg bg-[#33a137] px-3 py-2 text-xs font-semibold text-white hover:bg-[#2b8a30]"
            >
              Open
            </button>
            <button
              type="button"
              onClick={downloadFile}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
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
    <form onSubmit={onSubmit} className="grid gap-4 lg:grid-cols-[1fr_220px]">
      <div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {QUOTE_FIELDS.map((field) => (
            <label key={field.name} className="block">
              <span className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-white/45">
                {field.label}
              </span>
              <select
                name={field.name}
                value={quote[field.name]}
                onChange={update}
                required={field.name === "houseSize"}
                className="w-full rounded-lg border border-white/10 bg-[#0c1824] px-2 py-2 text-xs text-white outline-none focus:border-[#33a137]"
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
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-white/45">
              Notes
            </span>
            <input
              name="notes"
              value={quote.notes}
              onChange={update}
              placeholder="Plot size, elevation, timeline"
              className="w-full rounded-lg border border-white/10 bg-[#0c1824] px-3 py-2 text-xs text-white outline-none placeholder:text-white/30 focus:border-[#33a137]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-white/45">
              Phone
            </span>
            <input
              type="tel"
              name="phone"
              required
              value={quote.phone}
              onChange={update}
              placeholder="03xx xxxxxxx"
              className="w-full rounded-lg border border-white/10 bg-[#0c1824] px-3 py-2 text-xs text-white outline-none placeholder:text-white/30 focus:border-[#33a137]"
            />
          </label>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <button
            type="submit"
            disabled={status === "sending"}
            className="rounded-lg bg-[#33a137] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#f7b928] hover:text-[#071018] disabled:opacity-60"
          >
            {status === "sending" ? "Sending…" : "Get quotation"}
          </button>
          {status === "error" && (
            <p className="text-xs text-red-300">Could not send. Try again in a moment.</p>
          )}
        </div>
      </div>
      <aside className="hidden rounded-xl border border-white/10 bg-white/[0.04] p-4 lg:block">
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
