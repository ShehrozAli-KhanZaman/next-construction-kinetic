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
    <section id="projects" className="relative flex items-center px-4 py-16 sm:px-6 sm:py-24">
      <div className="relative z-10 w-full max-w-5xl mx-auto">
        {/* Section label */}
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="mb-5 text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#f7b928]">
            Featured project
          </p>
        </motion.div>

        {/* Main card - clickable */}
        <motion.button
          onClick={handleExplore}
          className="w-full text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded-2xl"
          variants={reveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-40px" }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.995 }}
        >
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] backdrop-blur-xl border border-white/10 p-6 md:p-10 lg:p-12 shadow-2xl">
            {/* Animated gradient border on hover */}
            <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-emerald-500/20 via-teal-500/10 to-emerald-500/20" />

            <div className="relative">
              {/* Split layout: left content, right highlights */}
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
                {/* Left - Main content */}
                <div className="flex-1 space-y-6">
                  <motion.h2
                    className="text-2xl md:text-3xl lg:text-4xl font-bold text-white leading-tight"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    <span className="block text-white/90">
                      {featuredProject.title}
                    </span>
                    <span className="mt-1 block text-[#f7b928]">
                      {featuredProject.tagline}
                    </span>
                  </motion.h2>

                  <div className="space-y-4">
                    <p className="text-sm font-medium text-[#f7b928]">
                      {featuredProject.developer}
                    </p>
                    <p className="text-sm leading-relaxed text-white/70 md:text-base">
                      {featuredProject.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {featuredProject.highlights.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-white/70"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-white">
                      <FaMapMarkerAlt className="text-[#33a137]" size={12} />
                      {featuredProject.location}
                    </span>
                    <span className="text-sm font-semibold text-[#f7b928]">View project</span>
                  </div>
                </div>

                {/* Right - YouTube video (visible on all screens) */}
                <div
                  className="w-full lg:w-80 flex-shrink-0"
                  onClick={(e) => e.stopPropagation()}
                  role="presentation"
                >
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-black/30 border border-white/5">
                    <iframe
                      src="https://www.youtube.com/embed/WdJnuc3SQKI?autoplay=1&mute=0&loop=1&playlist=WdJnuc3SQKI"
                      title="The Springs Apartment Homes"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="absolute inset-0 w-full h-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.button>
      </div>
    </section>
  )
}
