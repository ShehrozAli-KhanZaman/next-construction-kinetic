"use client"

import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { ArrowRight, Building2, CheckCircle2, MapPin } from "lucide-react"
import { DARK_PANEL, Eyebrow, HOME_CONTAINER, HOME_HEADING, HOME_SECTION, PANEL_PADDING, PanelGlows } from "@/components/home/homeLayout"

const featuredProject = {
  title: "The Springs Apartment Homes",
  tagline: "Luxury Urban Living in Lahore",
  developer: "Orbit Housing / Orbit Developers",
  location: "Canal Bank Road (near DHA EME & Izmir Town), Lahore",
  description:
    "One of Lahore's most distinguished residential developments, reimagining modern apartment living with comfort, convenience, and community-centric design. Contemporary architecture, thoughtful planning, and lifestyle-driven amenities.",
  highlights: [
    "Prime Location on Main Canal Road",
    "DHA, Metro, Ring Road connectivity",
    "Retail, education & healthcare nearby",
    "High-demand rental market",
  ],
  slug: "the-springs",
}

const reveal = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] } },
}

export default function Projects() {
  const router = useRouter()

  const handleExplore = () => {
    router.push(`/projects/${featuredProject.slug}`)
  }

  return (
    <section id="projects" className={HOME_SECTION}>
      <motion.div
        variants={reveal}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className={`${HOME_CONTAINER} ${DARK_PANEL}`}>
        <PanelGlows />
        <div className={`relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 ${PANEL_PADDING}`}>
          <div className="relative overflow-hidden rounded-2xl bg-black shadow-[0_30px_60px_-25px_rgba(0,0,0,0.9)] ring-1 ring-white/10 sm:rounded-3xl">
            <div className="relative aspect-video">
              <iframe
                src="https://www.youtube.com/embed/WdJnuc3SQKI?mute=1&loop=1&playlist=WdJnuc3SQKI"
                title="The Springs Apartment Homes"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            </div>
          </div>

          <div>
            <Eyebrow icon={Building2}>Featured project</Eyebrow>
            <h2 className={`mt-5 text-white ${HOME_HEADING}`}>{featuredProject.title}</h2>
            <p className="mt-2 text-sm font-semibold text-[#f7b928]">{featuredProject.tagline}</p>
            <p className="mt-4 text-sm leading-relaxed text-white/65">{featuredProject.description}</p>
            <p className="mt-5 inline-flex items-start gap-2 rounded-xl bg-white/[0.05] px-3 py-2 text-[13px] text-white/80 ring-1 ring-white/[0.08]">
              <MapPin className="mt-0.5 shrink-0 text-[#5fd163]" size={15} />
              {featuredProject.location}
            </p>
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {featuredProject.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[13px] leading-snug text-white/75">
                  <CheckCircle2 size={15} className="mt-px shrink-0 text-[#5fd163]" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <button
                type="button"
                onClick={handleExplore}
                className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#071018] shadow-lg shadow-black/30 transition hover:bg-[#f7b928]">
                View project
                <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
              </button>
              <p className="text-xs text-white/40">{featuredProject.developer}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
