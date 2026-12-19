"use client"

import { useState } from "react"
import { PLACEHOLDER_IMAGE } from "@/utils/realtormfiApi"

// <img> with responsive srcset, lazy loading and a placeholder when the image is missing or
// fails to load. Variants are already resized WebP files, so next/image is not needed here.
export default function HouseImage({ src, srcSet, sizes, alt, className = "", priority = false, ...rest }) {
  const [failed, setFailed] = useState(false)
  const useFallback = failed || !src
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={useFallback ? PLACEHOLDER_IMAGE : src}
      srcSet={useFallback ? undefined : srcSet}
      sizes={useFallback ? undefined : sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      onError={() => setFailed(true)}
      className={`${className} ${useFallback ? "bg-slate-800" : ""}`}
      draggable={false}
      {...rest}
    />
  )
}
