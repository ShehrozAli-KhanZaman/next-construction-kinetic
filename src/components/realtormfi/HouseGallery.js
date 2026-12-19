"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react"
import HouseImage from "./HouseImage"
import { PLACEHOLDER_IMAGE } from "@/utils/realtormfiApi"

// Main image + thumbnail strip + full-screen viewer. Swipe on touch, arrow keys on desktop.
export default function HouseGallery({ images, title }) {
  const slides = images.length
    ? images
    : [{ image_id: "placeholder", thumb: PLACEHOLDER_IMAGE, card: PLACEHOLDER_IMAGE, large: PLACEHOLDER_IMAGE }]
  const [index, setIndex] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const touch = useRef(null)
  const strip = useRef(null)
  const count = slides.length
  const current = slides[Math.min(index, count - 1)]

  const go = useCallback((delta) => setIndex((i) => (i + delta + count) % count), [count])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft") go(-1)
      if (e.key === "ArrowRight") go(1)
      if (e.key === "Escape") setFullscreen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [go])

  useEffect(() => {
    strip.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" })
  }, [index])

  useEffect(() => {
    document.body.style.overflow = fullscreen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [fullscreen])

  // Preload the neighbours so swiping feels instant.
  useEffect(() => {
    if (count < 2) return
    ;[slides[(index + 1) % count], slides[(index - 1 + count) % count]].forEach((s) => {
      const img = new Image()
      img.src = s.large
    })
  }, [index, count, slides])

  const touchHandlers = {
    onTouchStart: (e) => (touch.current = e.touches[0].clientX),
    onTouchEnd: (e) => {
      if (touch.current === null) return
      const dx = e.changedTouches[0].clientX - touch.current
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
      touch.current = null
    },
  }

  const srcSet = (img) => (img.image_id === "placeholder" ? undefined : `${img.card} 960w, ${img.large} 1920w`)

  const arrows = (big) =>
    count > 1 && (
      <>
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous photo"
          className={`absolute left-3 top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/75 ${big ? "h-12 w-12" : "h-10 w-10"}`}>
          <ChevronLeft size={big ? 26 : 22} />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next photo"
          className={`absolute right-3 top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/75 ${big ? "h-12 w-12" : "h-10 w-10"}`}>
          <ChevronRight size={big ? 26 : 22} />
        </button>
      </>
    )

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-white/10 sm:aspect-[16/10]" {...touchHandlers}>
        <HouseImage
          key={current.image_id}
          src={current.large}
          srcSet={srcSet(current)}
          sizes="(max-width: 1024px) 100vw, 760px"
          alt={`${title} - photo ${index + 1} of ${count}`}
          priority={index === 0}
          className="h-full w-full cursor-zoom-in object-cover"
          onClick={() => images.length && setFullscreen(true)}
        />
        {arrows(false)}
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          <span className="rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            {index + 1} / {count}
          </span>
          {images.length > 0 && (
            <button type="button" onClick={() => setFullscreen(true)} className="rounded-full bg-black/60 p-2 text-white backdrop-blur hover:bg-black/80" aria-label="Full screen">
              <Expand size={16} />
            </button>
          )}
        </div>
      </div>

      {count > 1 && (
        <div ref={strip} className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
          {slides.map((img, i) => (
            <button
              key={img.image_id}
              data-index={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              className={`relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-lg ring-2 transition sm:w-28 ${i === index ? "ring-amber-400" : "opacity-60 ring-transparent hover:opacity-100"}`}>
              <HouseImage src={img.thumb} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {fullscreen && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-black/95" role="dialog" aria-modal="true" aria-label="Photo viewer">
          <div className="flex items-center justify-between p-4 text-white">
            <span className="text-sm text-slate-300">
              {index + 1} / {count}
            </span>
            <button type="button" onClick={() => setFullscreen(false)} className="rounded-full bg-white/10 p-2 hover:bg-white/20" aria-label="Close">
              <X size={22} />
            </button>
          </div>
          <div className="relative flex flex-1 items-center justify-center px-2 pb-6" {...touchHandlers}>
            <HouseImage key={current.image_id} src={current.large} alt={`${title} - photo ${index + 1}`} className="max-h-full max-w-full object-contain" priority />
            {arrows(true)}
          </div>
        </div>
      )}
    </div>
  )
}
