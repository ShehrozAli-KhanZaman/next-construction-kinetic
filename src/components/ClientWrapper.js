"use client"

import { useEffect } from "react"
import { useTheme } from "@/context/ThemeContext"

// Keeps the <html> theme class in sync. It renders children straight away so
// pages are server-rendered and above-the-fold media (the hero poster) can
// start loading before the JavaScript bundle has hydrated.
export default function ClientWrapper({ children }) {
  const { theme } = useTheme()

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark")
  }, [theme])

  return children
}
