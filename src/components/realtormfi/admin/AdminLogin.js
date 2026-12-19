"use client"

import { useState } from "react"
import { Eye, EyeOff, Loader2, Lock, ShieldCheck } from "lucide-react"
import { adminLogin } from "@/utils/realtormfiApi"

export default function AdminLogin({ onSignedIn, notice }) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const session = await adminLogin(username.trim(), password)
      setPassword("")
      onSignedIn(session)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white/5 p-8 text-white ring-1 ring-white/10 backdrop-blur">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600">
          <ShieldCheck size={28} />
        </div>
        <h1 className="mt-5 text-center text-2xl font-bold">Image manager</h1>
        <p className="mt-1 text-center text-sm text-slate-400">Realtor MFI houses</p>

        {(notice || error) && (
          <p className={`mt-6 rounded-xl px-4 py-3 text-sm ${error ? "bg-red-500/15 text-red-200" : "bg-amber-400/15 text-amber-100"}`}>{error || notice}</p>
        )}

        <label className="mt-6 block text-sm font-medium text-slate-300">
          Username
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
            className="mt-1.5 h-11 w-full rounded-xl bg-slate-900/80 px-3 text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </label>
        <label className="mt-4 block text-sm font-medium text-slate-300">
          Password
          <span className="relative mt-1.5 block">
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="h-11 w-full rounded-xl bg-slate-900/80 px-3 pr-10 text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </label>
        <button
          type="submit"
          disabled={busy}
          className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 font-semibold transition hover:bg-blue-500 disabled:opacity-60">
          {busy ? <Loader2 size={18} className="animate-spin" /> : <Lock size={16} />} Sign in
        </button>
      </form>
    </main>
  )
}
