"use client"

import { useEffect } from "react"
import { ToastContainer } from "react-toastify"
import PropertySearch from "@/components/sections/PropertySearch"
import FeaturedHouses from "@/components/sections/FeaturedHouses"
import PlotFinderShowcase from "@/components/sections/PlotFinderShowcase"
import Projects from "@/components/sections/Projects"
import Construction from "@/components/sections/Construction"
import HomeFooter from "@/components/home/HomeFooter"
import { useActiveSection } from "@/context/ActiveSectionContext"

export default function Home() {
  const { setConstructionView } = useActiveSection()

  useEffect(() => {
    const hash = window.location.hash.replace("#", "")
    if (!hash) return
    if (hash === "layouts") setConstructionView("layouts")
    const id = hash === "layouts" ? "construction" : hash
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [setConstructionView])

  return (
    <div className="relative min-h-screen bg-[#070b12] text-white">
      <ToastContainer />
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-32 -top-24 h-[460px] w-[460px] rounded-full bg-[#33a137]/20 blur-[130px]" />
        <div className="absolute bottom-[-80px] right-[-40px] h-[420px] w-[420px] rounded-full bg-[#f7b928]/10 blur-[140px]" />
        <div className="home-grid absolute inset-0" />
      </div>
      <div className="relative z-10">
        <PropertySearch />
        <PlotFinderShowcase />
        <FeaturedHouses />
        <Projects />
        <Construction />
        <HomeFooter />
      </div>
    </div>
  )
}
