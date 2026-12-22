"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { useTheme } from "@/context/ThemeContext"
import { Moon, Sun, Menu, X } from "lucide-react"
import { useActiveSection } from "@/context/ActiveSectionContext"
import { loginUser } from "@/utils/auth"

export default function NavBar() {
  const [navbar, setNavbar] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [render, setRender] = useState(true)
  const { theme, toggleTheme } = useTheme()
  const { setConstructionView } = useActiveSection()

  useEffect(() => {
    const timer = setTimeout(() => {
      setRender(false)
    }, 5000) // 2 seconds total loading time

    return () => clearTimeout(timer)
  }, [])
  const navRef = useRef(null)
  const pathname = usePathname()
  const isHomePage = pathname === "/"

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    if (render) {
      loginUser({})
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  })

  const navVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: { opacity: 1, y: 0 },
  }

  const goToSection = (event, item) => {
    setNavbar(false)
    if (item.view) setConstructionView(item.view)
    if (!isHomePage || !item.href?.startsWith("/#")) return
    event.preventDefault()
    const hash = item.href.slice(2)
    const id = hash === "layouts" ? "construction" : hash
    if (hash === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const navItems = [
    { name: "PROPERTIES", href: "/#home" },
    { name: "CONSTRUCTION", href: "/#construction", view: "plan" },
    { name: "HOUSE LAYOUTS", href: "/#layouts", view: "layouts" },
    // { name: "UAE CHAPTER", href: "/uae" },
    // { name: "LHR VERTICAL PROJECTS", href: "/vertical-projects" },
    { name: "CONTACT US", href: "https://wa.me/message/2HVNP5DPG5BOP1" },//"/contact"
  ]

  return (
    <motion.div
      variants={navVariants}
      initial="hidden"
      animate="visible"
      className="w-full">
      <nav
        className={`w-full fixed top-0 left-0 right-0 z-30 transition-all duration-500 py-1 ${
          isHomePage
            ? scrolled
              ? "border-b border-white/10 bg-[#070b12]/75 py-1 backdrop-blur-xl"
              : "bg-transparent py-2"
            : scrolled
              ? "bg-white/95 shadow-md backdrop-blur-md dark:bg-gray-900/95"
              : "bg-transparent py-2"
        }`}>
        <div className="justify-between px-4 mx-auto lg:max-w-[80rem] md:items-center md:flex md:px-8">
          {/* MOBILE MENU */}
          <div className="flex justify-between items-center md:hidden">
            <Link
              href="/"
              onClick={(event) => {
                if (!isHomePage) return
                event.preventDefault()
                setNavbar(false)
                window.scrollTo({ top: 0, behavior: "smooth" })
              }}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center">
                <Image
                  src="/images/Logo/RealtorMfiNew.png"
                  alt="REALTOR MFI"
                  width={120}
                  height={20}
                  className="w-[175px] h-[45px] sm:w-[185px] sm:h-[48px] md:w-[195px] md:h-[50px] lg:w-[205px] lg:h-[52px]"
                />
              </motion.div>
            </Link>

            <button
              className={`p-2 rounded-md outline-none ${
                isHomePage
                  ? "bg-white/10 text-white"
                  : scrolled
                    ? "bg-primary/10 text-primary dark:bg-primary/20 dark:text-white"
                    : "bg-white/20 text-primary dark:bg-gray-900/30 dark:text-white"
              }`}
              onClick={() => setNavbar(!navbar)}>
              {navbar ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* DESKTOP NAVBAR */}
          <div className="hidden md:flex w-full items-center justify-between">
            {/* LEFT 2 TABS */}
            <motion.ul className="flex gap-4" variants={navVariants}>
              {navItems.slice(0, 2).map((item) => (
                <motion.li key={item.name} variants={itemVariants}>
                  <Link
                    href={item.href || "#"}
                    className={`relative text-[11px] font-medium tracking-[0.14em] transition-colors duration-300 group ${
                      isHomePage
                        ? "text-white/75 hover:text-white"
                        : scrolled
                          ? "text-gray-800 hover:text-primary dark:text-gray-200"
                          : "text-white hover:text-primary"
                    }`}
                    onClick={(event) => goToSection(event, item)}>
                    {item.name}
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary dark:bg-secondary group-hover:w-full transition-all duration-300"></span>
                  </Link>
                </motion.li>
              ))}
            </motion.ul>

            {/* CENTER LOGO */}
            <Link
              href="/"
              onClick={(event) => {
                if (!isHomePage) return
                event.preventDefault()
                setNavbar(false)
                window.scrollTo({ top: 0, behavior: "smooth" })
              }}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center">
                <Image
                  src="/images/Logo/RealtorMfiNew.png"
                  alt="REALTOR MFI"
                  width={160}
                  height={40}
                  className="w-[150px] h-[35px] md:w-[160px] md:h-[37px] lg:w-[170px] lg:h-[40px] xl:w-[180px] xl:h-[42px]"
                />
              </motion.div>
            </Link>

            {/* RIGHT 2 TABS */}
            <motion.ul className="flex gap-4" variants={navVariants}>
              {navItems.slice(2, 4).map((item) => (
                <motion.li key={item.name} variants={itemVariants}>
                  <Link
                    href={item.href || "#"}
                    className={`relative text-[11px] font-medium tracking-[0.14em] transition-colors duration-300 group ${
                      isHomePage
                        ? "text-white/75 hover:text-white"
                        : scrolled
                          ? "text-gray-800 hover:text-primary dark:text-gray-200"
                          : "text-white hover:text-primary"
                    }`}
                    onClick={(event) => goToSection(event, item)}>
                    {item.name}
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary dark:bg-secondary group-hover:w-full transition-all duration-300"></span>
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          </div>

          {/* MOBILE MENU DROPDOWN */}
          <div
            className={`md:hidden ${navbar
              ? `absolute left-0 right-0 top-[60px] z-40 block shadow-lg ${
                  isHomePage
                    ? "border-b border-white/10 bg-[#070b12]/95 backdrop-blur-xl"
                    : "bg-white dark:bg-gray-900"
                }`
              : "hidden"
              }`}>
            <motion.ul
              ref={navRef}
              variants={navVariants}
              className="px-4 py-2 space-y-2">
              {navItems.map((item) => (
                <motion.li
                  key={item.name}
                  variants={itemVariants}
                  className="text-xs text-center border-b border-gray-200 dark:border-gray-700 py-2">
                  <Link
                    href={item.href || "#"}
                    className={`${
                      isHomePage
                        ? "text-white/80 hover:text-white"
                        : "text-gray-800 hover:text-primary dark:text-gray-200"
                    } font-medium tracking-[0.12em] transition-colors duration-300`}
                    onClick={(event) => goToSection(event, item)}>
                    {item.name}
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </div>
      </nav>
    </motion.div>
  )
}
