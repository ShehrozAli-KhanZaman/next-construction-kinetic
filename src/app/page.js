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
    // One calm, static background: deep navy, slightly lighter through the middle of the page.
    // No fixed, blurred or animated layers, so scrolling stays smooth on phones.
    <div className="relative min-h-screen bg-[#070c15] bg-[linear-gradient(180deg,#070c15_0%,#0a1220_35%,#0a1220_70%,#070c15_100%)] text-white">
      <ToastContainer />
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
