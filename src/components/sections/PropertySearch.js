"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import LocationSelect from "../LocationSelectProp"

const HERO_IMAGES = [
  "/images/Maps/Kanal/DHA/E-DHA-1K-1.jpg",
  "/images/Maps/Kanal/DHA/E-DHA-1K-2.jpg",
  "/images/Maps/Kanal/DHA/E-DHA-1K-3.jpg",
]

const propertyTypes = ["Plot", "House"]
const PRICE_MIN = "0"
const PRICE_MAX = "90000000000000000"

const moreOptionsVariants = {
  hidden: { height: 0, opacity: 0 },
  visible: { height: "auto", opacity: 1, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit: { height: 0, opacity: 0, transition: { duration: 0.25 } },
}

const ease = [0.22, 1, 0.36, 1]

export default function PropertySearch() {
  const router = useRouter()
  const [showMoreOptions, setShowMoreOptions] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedId, setSelectedId] = useState(1)
  const [formData, setFormData] = useState({
    propertyType: "Plot",
    location: "",
    sizeRange: { min: "", max: "" },
    priceRange: { min: PRICE_MIN, max: PRICE_MAX },
  })
  const [displaySizeRange, setDisplaySizeRange] = useState({ min: "", max: "" })

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleRangeChange = (range, field, value) => {
    if (range === "sizeRange") {
      setDisplaySizeRange((prev) => ({
        ...prev,
        [field]: value,
      }))

      let convertedValue = value
      if (value) {
        convertedValue = (parseFloat(value) * 225).toString()
      }

      setFormData((prev) => ({
        ...prev,
        [range]: { ...prev[range], [field]: convertedValue },
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        [range]: { ...prev[range], [field]: value },
      }))
    }
  }

  const handleSearch = () => {
    setLoading(true)
    try {
      let path =
        formData.propertyType === "Plot"
          ? "/properties/plots"
          : "/properties/houses"

      if (selectedId === 2) {
        path = "/properties/rent"
      }

      const params = []
      params.push(`type=${formData.propertyType}`)

      if (formData.propertyType === "Plot" && formData.location) {
        params.push(`area=${encodeURIComponent(formData.location)}`)
      } else if (formData.location) {
        params.push(`house_location=${encodeURIComponent(formData.location)}`)
      }

      if (formData.sizeRange.min) params.push(`min_size=${formData.sizeRange.min}`)
      if (formData.sizeRange.max) params.push(`max_size=${formData.sizeRange.max}`)
      if (formData.priceRange.min) params.push(`min_price=${formData.priceRange.min}`)
      if (formData.priceRange.max) params.push(`max_price=${formData.priceRange.max}`)
      params.push("pool=all")

      router.push(`${path}?${params.join("&")}`)
    } catch (error) {
      toast.error("Please Try Again!", {
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleOptionA = () =>
    new Promise(() => {
      setSelectedId(1)
    })

  const handleOptionB = () =>
    new Promise(() => {
      setSelectedId(2)
      handleChange("propertyType", "House")
    })

  const handleOptionC = () => {
    router.push("/plot-finder")
    return Promise.resolve()
  }

  const buttons = [
    { id: 1, label: "BUY", onPress: handleOptionA },
    { id: 2, label: "RENT", onPress: handleOptionB },
    { id: 3, label: "PLOT FINDER", onPress: handleOptionC },
  ]

  const fieldClass =
    "w-full rounded-xl border border-white/15 bg-[#0c1824]/80 px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#33a137]"

  const shownPrice = (field, hidden) =>
    formData.priceRange[field] === hidden ? "" : formData.priceRange[field]

  return (
    <section id="home" className="relative flex min-h-[100svh] items-center px-4 pb-24 pt-28 sm:px-6">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#f7b928]">
            Realtor MFI
          </p>
          <h1 className="mt-4 max-w-xl text-[2.6rem] font-semibold leading-[1.02] tracking-tight sm:text-6xl">
            Find the plot.
            <span className="mt-1 block text-white/90">Build the home.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/65">
            Search Lahore listings, open a plot on the map, or price the house you want built. One studio, from the file to the finish.
          </p>
          <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 text-sm">
            {[
              ["DHA · LDA", "Live listings"],
              ["Plot map", "Area to number"],
              ["Build", "Grey to finish"],
            ].map(([title, detail]) => (
              <div key={title} className="border-l border-[#f7b928]/50 pl-3">
                <dt className="font-medium text-white">{title}</dt>
                <dd className="mt-1 text-xs text-white/45">{detail}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 hidden max-w-lg grid-cols-3 gap-2 lg:grid">
            {HERO_IMAGES.map((src, index) => (
              <img
                key={src}
                src={src}
                alt={`Realtor MFI house ${index + 1}`}
                className="h-24 w-full rounded-xl object-cover ring-1 ring-white/10"
              />
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.12, ease }}
          className="overflow-visible rounded-3xl border border-white/10 bg-[#0b121c]/80 p-4 shadow-[0_30px_90px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-5"
        >
          <div className="mb-1 h-px w-16 bg-[#f7b928]" />
          <div className="mt-3 grid grid-cols-3 gap-1 rounded-2xl bg-black/30 p-1">
            {buttons.map((button) => {
              const active = selectedId === button.id && button.id !== 3
              return (
                <button
                  key={button.id}
                  type="button"
                  onClick={() => button.onPress()}
                  className={`rounded-xl px-2 py-2.5 text-[11px] font-semibold tracking-wide transition sm:text-xs ${
                    active
                      ? "bg-[#33a137] text-white"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {button.label}
                </button>
              )
            })}
          </div>

          <div className="mt-2 grid gap-3 sm:grid-cols-[140px_1fr]">
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-white/45">
                Type
              </span>
              <select
                value={formData.propertyType}
                onChange={(e) => handleChange("propertyType", e.target.value)}
                className={fieldClass}
                disabled={selectedId === 2}
              >
                {propertyTypes.map((type) => (
                  <option key={type} value={type} className="text-black">
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <LocationSelect onChange={(value) => handleChange("location", value)} className="w-full min-w-0" />
          </div>

          <button
            type="button"
            onClick={() => setShowMoreOptions((open) => !open)}
            className="mt-3 text-xs text-white/55 transition hover:text-[#f7b928]"
          >
            {showMoreOptions ? "Hide size and price" : "Size and price"}
          </button>

          <AnimatePresence initial={false}>
            {showMoreOptions && (
              <motion.div
                variants={moreOptionsVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="overflow-hidden"
              >
                <div className="grid grid-cols-2 gap-3 pt-3">
                  {[
                    ["Min size", "min", "Marla"],
                    ["Max size", "max", "Marla"],
                  ].map(([label, field, placeholder]) => (
                    <label key={field} className="block">
                      <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-white/45">
                        {label}
                      </span>
                      <input
                        type="number"
                        value={displaySizeRange[field]}
                        onChange={(e) => handleRangeChange("sizeRange", field, e.target.value)}
                        className={fieldClass}
                        placeholder={placeholder}
                      />
                    </label>
                  ))}
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-white/45">
                      Min price
                    </span>
                    <input
                      type="number"
                      value={shownPrice("min", PRICE_MIN)}
                      onChange={(e) => handleRangeChange("priceRange", "min", e.target.value || PRICE_MIN)}
                      className={fieldClass}
                      placeholder="PKR"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-white/45">
                      Max price
                    </span>
                    <input
                      type="number"
                      value={shownPrice("max", PRICE_MAX)}
                      onChange={(e) => handleRangeChange("priceRange", "max", e.target.value || PRICE_MAX)}
                      className={fieldClass}
                      placeholder="PKR"
                    />
                  </label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={handleSearch}
            disabled={loading}
            className="mt-4 w-full rounded-xl bg-[#33a137] py-3 text-sm font-semibold text-white transition hover:bg-[#f7b928] hover:text-[#071018] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Finding…" : "Find"}
          </button>
        </motion.div>
      </div>

      <a href="#projects" className="home-scroll absolute bottom-6 left-1/2 -translate-x-1/2" aria-label="Scroll to featured project">
        <span />
      </a>
    </section>
  )
}
