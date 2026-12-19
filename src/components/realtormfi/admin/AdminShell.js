"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Images, LayoutGrid, Loader2, LogOut } from "lucide-react"
import AdminLogin from "./AdminLogin"
import { adminLogout, adminMe } from "@/utils/realtormfiApi"

const NAV = [
  { href: "/realtormfi-admin/listings", label: "Listings", icon: LayoutGrid },
  { href: "/realtormfi-admin", label: "Image manager", icon: Images },
]

// Sign-in gate + header for the realtor's admin pages. The session itself is an HttpOnly
// cookie handled by /api/realtormfi/admin/*; this only asks whether it is still valid.
export default function AdminShell({ children, fullHeight = false }) {
  const pathname = usePathname()
  const [session, setSession] = useState(undefined) // undefined = checking
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    adminMe()
      .then((data) => setSession(data))
      .catch(() => setSession(null))
  }, [])

  const onAuthError = useCallback((error) => {
    if (error?.status === 401) {
      setNotice(error.message || "Your session has expired. Please sign in again.")
      setSession(null)
    }
  }, [])

  const signOut = async () => {
    await adminLogout().catch(() => {})
    setSession(null)
  }

  if (session === undefined) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        <Loader2 className="animate-spin" size={28} />
      </main>
    )
  }

  if (!session) {
    return (
      <AdminLogin
        notice={notice}
        onSignedIn={(s) => {
          setNotice(null)
          setSession(s)
        }}
      />
    )
  }

  return (
    <div className={`flex flex-col bg-slate-950 text-white ${fullHeight ? "h-screen" : "min-h-screen"}`}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600">
            <Images size={18} />
          </span>
          <div>
            <p className="font-semibold leading-tight">Realtor MFI admin</p>
            <p className="text-xs text-slate-400">Signed in as {session.username}</p>
          </div>
        </div>
        <nav className="flex items-center gap-1 rounded-full bg-white/5 p-1 ring-1 ring-white/10">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition ${active ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-white/10"}`}>
                <Icon size={15} /> {label}
              </Link>
            )
          })}
        </nav>
        <button type="button" onClick={signOut} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">
          <LogOut size={15} /> Sign out
        </button>
      </header>
      {children(onAuthError)}
    </div>
  )
}
