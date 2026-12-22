"use client"

import { useEffect, useRef, useState } from "react"
import { getImageProps } from "next/image"

/**
 * Hero footage options, chosen at build time with NEXT_PUBLIC_HERO_VIDEO_VARIANT
 * ("1" or "2"; anything else falls back to "1"). Only the selected option's poster
 * and video URLs ever reach the page, so the other option is never downloaded.
 *
 * Each option has two cuts so neither is upscaled by object-cover: a 16:9 file for
 * tablet/desktop and a 9:16 file for phones. Posters are each loop's first frame,
 * so the hand-off from still to video is invisible.
 */
const HERO_OPTION_1 = {
  // Option 1: "A house under construction with a large concrete slab" (Pexels #27086044).
  // 10 s seamless loop, H.264 High, 30 fps, no audio, faststart.
  alt: "A modern concrete villa taking shape on site",
  poster: {
    landscape: "/images/hero/hero-poster.jpg",
    portrait: "/images/hero/hero-poster-portrait.jpg",
  },
  video: {
    landscape: "/videos/hero/hero-landscape.mp4",
    portrait: "/videos/hero/hero-portrait.mp4",
  },
}

const HERO_OPTION_2 = {
  // Option 2: dark cinematic luxury edit. Four Pexels clips joined by slow dissolves:
  // villa facade at dusk (#17224730) → craftsman finishing timber (#35323766) →
  // warm-lit timber stair (#39024320) → aerial of the finished home at twilight (#39024336).
  // 11.6 s seamless loop, H.264 High, 30 fps, no audio, faststart.
  alt: "A contemporary villa at dusk, lit by warm architectural lighting",
  poster: {
    landscape: "/images/hero/option-2/poster.jpg",
    portrait: "/images/hero/option-2/poster-mobile.jpg",
  },
  video: {
    landscape: "/videos/hero/option-2/desktop.mp4",
    portrait: "/videos/hero/option-2/mobile.mp4",
  },
}

// Next inlines NEXT_PUBLIC_* at build time, so this comparison is a constant and the
// unused option is dropped from the bundle. Missing or unknown values fall back to 2.
const HERO = process.env.NEXT_PUBLIC_HERO_VIDEO_VARIANT === "1" ? HERO_OPTION_1 : HERO_OPTION_2

const MOBILE_QUERY = "(max-width: 767px)"

const common = {
  alt: HERO.alt,
  fill: true,
  priority: true,
  fetchPriority: "high",
  quality: 70,
  sizes: "100vw",
}
const {
  props: { srcSet: portraitSrcSet },
} = getImageProps({ ...common, src: HERO.poster.portrait })
const { props: posterProps } = getImageProps({ ...common, src: HERO.poster.landscape })

/**
 * Should this visit get the moving video, or stay on the still poster?
 * The poster is the full experience; the video is an enhancement.
 */
function canPlayVideo() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false
  const connection = navigator.connection
  if (connection?.saveData) return false
  // Only genuinely slow links: Chrome labels many ordinary connections "3g".
  if (connection && /2g$/.test(connection.effectiveType || "")) return false
  return true
}

function whenIdle(callback) {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(callback, { timeout: 2500 })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(callback, 400)
  return () => window.clearTimeout(id)
}

export default function HeroMedia() {
  const videoRef = useRef(null)
  const [orientation, setOrientation] = useState(null)
  const [playing, setPlaying] = useState(false)

  // Attach the video only once the page has loaded and the main thread is idle,
  // so it never competes with the poster, fonts, or the app bundle.
  useEffect(() => {
    if (!canPlayVideo()) return undefined

    let cancelIdle = () => {}
    const start = () => {
      cancelIdle = whenIdle(() =>
        setOrientation(window.matchMedia(MOBILE_QUERY).matches ? "portrait" : "landscape")
      )
    }

    if (document.readyState === "complete") start()
    else window.addEventListener("load", start, { once: true })

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const onMotionChange = () => {
      if (motionQuery.matches) {
        videoRef.current?.pause()
        setPlaying(false)
      }
    }
    motionQuery.addEventListener("change", onMotionChange)

    return () => {
      cancelIdle()
      window.removeEventListener("load", start)
      motionQuery.removeEventListener("change", onMotionChange)
    }
  }, [])

  // Play only while the hero is on screen; this also covers browsers that refuse
  // autoplay: the promise rejects and the poster simply stays.
  useEffect(() => {
    const video = videoRef.current
    if (!orientation || !video) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => setPlaying(false))
        else video.pause()
      },
      { threshold: 0.15 }
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [orientation])

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0b1118] [mask-image:linear-gradient(to_bottom,black_80%,transparent)]" aria-hidden="true">
      <picture>
        <source media={MOBILE_QUERY} srcSet={portraitSrcSet} sizes="100vw" />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from posterProps */}
        <img {...posterProps} className="h-full w-full object-cover object-center" />
      </picture>

      {orientation && (
        <video
          ref={videoRef}
          key={orientation}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity [transition-duration:1200ms] ease-out ${
            playing ? "opacity-100" : "opacity-0"
          }`}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
          onError={() => setPlaying(false)}
        >
          <source src={HERO.video[orientation]} type="video/mp4" />
        </video>
      )}

      {/* Contrast: a quiet top band for the navbar, a deeper floor that melts into the page. */}
      <div className="absolute inset-0 bg-[#070b12]/35" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#070b12]/80 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-[#070b12] via-[#070b12]/55 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(7,11,18,0.55)_0%,rgba(7,11,18,0)_65%)]" />
    </div>
  )
}
