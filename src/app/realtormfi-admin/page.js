"use client"

import { useCallback, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Images } from "lucide-react"
import AdminShell from "@/components/realtormfi/admin/AdminShell"
import HouseSearch from "@/components/realtormfi/admin/HouseSearch"
import GalleryManager from "@/components/realtormfi/admin/GalleryManager"

export default function RealtorMfiImageAdmin() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const selected = Number(searchParams.get("house")) || null
  const [refreshKey, setRefreshKey] = useState(0)

  const select = useCallback(
    (houseId) => router.replace(houseId ? `${pathname}?house=${houseId}` : pathname, { scroll: false }),
    [router, pathname]
  )
  const onChanged = useCallback(() => setRefreshKey((k) => k + 1), [])

  return (
    <AdminShell fullHeight>
      {(onAuthError) => (
        <div className="grid min-h-0 flex-1 lg:grid-cols-[400px_1fr]">
          <aside className={`min-h-0 border-white/10 bg-slate-900/40 lg:block lg:border-r ${selected ? "hidden" : "block"}`}>
            <HouseSearch selectedId={selected} onSelect={select} onError={onAuthError} refreshKey={refreshKey} />
          </aside>
          <section className={`min-h-0 overflow-y-auto ${selected ? "block" : "hidden lg:block"}`}>
            {selected ? (
              <GalleryManager key={selected} houseId={selected} onBack={() => select(null)} onError={onAuthError} onChanged={onChanged} />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center text-slate-400">
                <Images size={40} className="text-slate-600" />
                <p className="mt-4 text-lg font-semibold text-slate-200">Choose a house</p>
                <p className="mt-1 max-w-sm text-sm">Search by house ID, number, area, size or price, then press “Manage images”.</p>
              </div>
            )}
          </section>
        </div>
      )}
    </AdminShell>
  )
}
