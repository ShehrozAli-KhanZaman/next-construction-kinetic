"use client"

import { useState } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { ArrowRight, Building2, CheckCircle2, MapPin, Play } from "lucide-react"
import { CTA_BASE, DARK_PANEL, Eyebrow, HOME_CONTAINER, HOME_HEADING, HOME_SECTION, PANEL_PADDING, PanelGlows } from "@/components/home/homeLayout"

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
  videoId: "WdJnuc3SQKI",
  cover: "/images/Springs/Header-1.jpg",
}

// Shows the project render with our own play button; YouTube's player (around 1 MB of its
// scripts) is only loaded once someone presses play.
function ProjectVideo() {
  const [playing, setPlaying] = useState(false)
  const { videoId, title, cover } = featuredProject
  if (playing) {
    return (
      <iframe
        src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="absolute inset-0 h-full w-full"
      />
    )
  }
  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Play video: ${title}`}
      className="group absolute inset-0 h-full w-full focus-visible:outline-none">
      <Image
        src={cover}
        alt=""
        fill
        sizes="(min-width: 1024px) 640px, 100vw"
        className="object-cover transition duration-700 group-hover:scale-[1.03]"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-[#071018]/80 via-[#071018]/10 to-transparent" />
      <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#071018] shadow-2xl ring-8 ring-white/20 transition duration-300 group-hover:scale-110 group-hover:bg-[#f7b928] group-focus-visible:ring-[#f7b928]/70 sm:h-20 sm:w-20">
        <Play size={26} className="ml-1 fill-current" />
      </span>
      <span className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-left">
        <span className="text-sm font-semibold text-white sm:text-base">Watch the project video</span>
        <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">Video</span>
      </span>
    </button>
  )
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
          <div className="relative overflow-hidden rounded-2xl bg-black shadow-[0_30px_60px_-25px_rgba(0,0,0,0.9)] ring-1 ring-white/10 sm:rounded-[20px]">
            <div className="relative aspect-video">
              <ProjectVideo />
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
                className={`${CTA_BASE} bg-white text-[#071018] shadow-lg shadow-black/30 hover:bg-[#f7b928]`}>
                View project
                <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
              </button>
              <p className="text-xs text-white/60">{featuredProject.developer}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
