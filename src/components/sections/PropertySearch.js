"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { ChevronDown, Search } from "lucide-react"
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
    { id: 1, label: "Buy", onPress: handleOptionA },
    { id: 2, label: "Rent", onPress: handleOptionB },
  ]

  const fieldClass =
    "w-full rounded-xl border border-white/15 bg-[#0c1824]/80 px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#33a137] md:h-9 md:rounded-lg md:px-2.5 md:py-0 md:text-xs"

  const shownPrice = (field, hidden) =>
    formData.priceRange[field] === hidden ? "" : formData.priceRange[field]

  return (
    <>
    <section id="home" className="relative h-[100svh] min-h-[680px] overflow-hidden">
      <img
        src={HERO_IMAGES[0]}
        alt=""
        className="home-hero-photo absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-[#070b12]/45" />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-[680px] flex-col items-center justify-center px-4 pb-8 pt-24 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease }}
          className="w-full rounded-[28px] border border-white/10 bg-[#070b12]/92 px-4 py-6 text-center text-white shadow-[0_30px_90px_rgba(0,0,0,0.55)] sm:px-7 sm:py-8"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#f7b928]">
            Realtor MFI · Lahore
          </p>
          <h1 className="mt-3 text-5xl font-semibold leading-[0.98] tracking-tight sm:text-6xl">
            Find the plot.
            <span className="mt-1 block">Build the home.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">
            Search a listing here. The map for a specific plot is just below.
          </p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease }}
          className="mt-6 w-full overflow-visible text-left"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:gap-2">
            <div className="grid h-[42px] grid-cols-2 rounded-full bg-white/[0.06] p-1 ring-1 ring-white/10 md:h-9 md:w-[148px] md:shrink-0">
              {buttons.map((button) => {
                const active = selectedId === button.id && button.id !== 3
                return (
                  <button
                    key={button.id}
                    type="button"
                    onClick={() => button.onPress()}
                    className={`relative rounded-full text-xs font-medium transition ${
                      active ? "text-white" : "text-white/55 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-mode"
                        className="absolute inset-0 rounded-full bg-[#33a137]"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative">{button.label}</span>
                  </button>
                )
              })}
            </div>

            <label className="block min-w-0 md:w-[108px] md:shrink-0">
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-white/45 md:mb-1 md:text-[10px]">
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

            <div className="min-w-0 flex-1">
              <LocationSelect onChange={(value) => handleChange("location", value)} className="w-full min-w-0" />
            </div>

            <button
              type="button"
              onClick={handleSearch}
              disabled={loading}
              className="inline-flex h-[42px] w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#33a137] px-5 text-sm font-semibold text-white transition hover:bg-[#f7b928] hover:text-[#071018] disabled:cursor-not-allowed disabled:opacity-60 md:h-9 md:w-auto md:px-4 md:text-xs"
            >
              <Search className="h-3.5 w-3.5" />
              {loading ? "Finding…" : "Find"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowMoreOptions((open) => !open)}
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-white/55 transition hover:text-[#f7b928]"
          >
            {showMoreOptions ? "Hide size and price" : "Size and price"}
            <ChevronDown className={`h-3.5 w-3.5 transition ${showMoreOptions ? "rotate-180" : ""}`} />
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
                <div className="grid grid-cols-2 gap-3 pt-3 sm:grid-cols-4">
                  {[
                    ["Min size", "min", "Marla"],
                    ["Max size", "max", "Marla"],
                  ].map(([label, field, placeholder]) => (
                    <label key={field} className="block">
                      <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-white/45 md:mb-1 md:text-[10px]">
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
                    <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-white/45 md:mb-1 md:text-[10px]">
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
                    <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-white/45 md:mb-1 md:text-[10px]">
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
        </motion.div>
        </motion.div>
      </div>
    </section>

    <section id="plot-finder" className="relative px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-0 overflow-hidden rounded-3xl border border-white/10 bg-[#0c1420] lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative min-h-[260px] sm:min-h-[340px]">
          <img
            src={HERO_IMAGES[1]}
            alt="A house located from the plot map"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c1420] via-transparent to-transparent lg:bg-gradient-to-r" />
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#f7b928]">
            Plot finder
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Find the exact plot on the map.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70 sm:text-base">
            Choose the area, the block, and the plot number. The map moves there, with the plots around it.
          </p>
          <button
            type="button"
            onClick={handleOptionC}
            className="mt-7 w-fit rounded-full bg-[#33a137] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#f7b928] hover:text-[#071018]"
          >
            Open plot finder
          </button>
        </div>
      </div>
    </section>
    </>
  )
}
