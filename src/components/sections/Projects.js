"use client"

import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { FaMapMarkerAlt } from "react-icons/fa"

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
    <section id="projects" className="relative px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto w-full max-w-6xl">
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#f7b928]">
            Featured project
          </p>
          <div className="mt-5 overflow-hidden rounded-3xl border border-white/10 bg-[#0c1420] shadow-[0_30px_80px_rgba(0,0,0,0.28)] lg:grid lg:grid-cols-[1.15fr_0.85fr]">
            <div className="relative min-h-[220px] bg-black sm:min-h-[320px] lg:min-h-[460px]">
              <iframe
                src="https://www.youtube.com/embed/WdJnuc3SQKI?mute=1&loop=1&playlist=WdJnuc3SQKI"
                title="The Springs Apartment Homes"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
              <h2 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                {featuredProject.title}
              </h2>
              <p className="mt-2 text-sm font-medium text-[#f7b928]">{featuredProject.tagline}</p>
              <p className="mt-4 text-sm leading-relaxed text-white/70">{featuredProject.description}</p>
              <p className="mt-4 inline-flex items-start gap-2 text-sm text-white/80">
                <FaMapMarkerAlt className="mt-0.5 shrink-0 text-[#33a137]" size={12} />
                {featuredProject.location}
              </p>
              <ul className="mt-5 space-y-2">
                {featuredProject.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-white/75">
                    <span className="h-1 w-1 rounded-full bg-[#f7b928]" />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={handleExplore}
                className="mt-7 w-fit rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#071018] transition hover:bg-[#f7b928]"
              >
                View project
              </button>
              <p className="mt-3 text-xs text-white/40">{featuredProject.developer}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
