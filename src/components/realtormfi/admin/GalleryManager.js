"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  GripVertical,
  Loader2,
  RefreshCw,
  Star,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react"
import HouseImage from "../HouseImage"
import {
  ACCEPTED_TYPES,
  adminGetHouse,
  deleteImage,
  houseCode,
  MAX_IMAGES,
  MAX_UPLOAD_MB,
  reorderImages,
  replaceImage,
  setPrimaryImage,
  uploadImage,
} from "@/utils/realtormfiApi"

const CONCURRENCY = 2
const RECOMMENDED_MIN = 5
let uploadSeq = 0

function ConfirmDelete({ image, isLast, busy, onCancel, onConfirm }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onCancel()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onCancel])
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="w-full max-w-sm rounded-2xl bg-slate-900 p-6 text-white ring-1 ring-white/10">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/20 text-red-300">
            <Trash2 size={20} />
          </span>
          <h3 id="confirm-title" className="text-lg font-semibold">
            Delete this photo?
          </h3>
        </div>
        <div className="mt-4 aspect-[4/3] overflow-hidden rounded-xl">
          <HouseImage src={image.card} alt="" className="h-full w-full object-cover" />
        </div>
        <p className="mt-4 text-sm text-slate-300">
          The photo is removed from the website and from storage. This cannot be undone.
          {image.is_primary && !isLast && " Another photo will become the cover."}
          {isLast && " This is the last photo: the house will show the default image."}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onCancel} disabled={busy} className="rounded-xl px-4 py-2 text-sm hover:bg-white/10" autoFocus>
            Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={busy} className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold hover:bg-red-500 disabled:opacity-60">
            {busy && <Loader2 size={15} className="animate-spin" />} Delete photo
          </button>
        </div>
      </div>
    </div>
  )
}

export default function GalleryManager({ houseId, onBack, onError, onChanged }) {
  const [house, setHouse] = useState(null)
  const [images, setImages] = useState([])
  const [loadError, setLoadError] = useState(null)
  const [uploads, setUploads] = useState([])
  const [notice, setNotice] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [dragId, setDragId] = useState(null)
  const [busyImage, setBusyImage] = useState({}) // image_id -> "cover" | "replace:<pct>" | "delete"
  const [confirm, setConfirm] = useState(null)
  const fileInput = useRef(null)
  const replaceInput = useRef(null)
  const replaceTarget = useRef(null)
  const orderBeforeDrag = useRef(null)
  const imagesRef = useRef([])
  const queueRunning = useRef(false)

  const applyHouse = useCallback((data) => {
    setHouse(data)
    setImages(data.images)
  }, [])

  useEffect(() => {
    imagesRef.current = images
  }, [images])

  const say = useCallback((type, text) => setNotice({ type, text, at: Date.now() }), [])

  const handleError = useCallback(
    (error) => {
      if (error.status === 401) return onError(error)
      say("error", error.message)
    },
    [onError, say]
  )

  useEffect(() => {
    if (notice?.type !== "success") return
    const timer = setTimeout(() => setNotice(null), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  const reload = useCallback(() => {
    setLoadError(null)
    return adminGetHouse(houseId)
      .then((data) => applyHouse(data.house))
      .catch((e) => (e.status === 401 ? onError(e) : setLoadError(e.message)))
  }, [houseId, applyHouse, onError])

  useEffect(() => {
    setHouse(null)
    setImages([])
    uploadsRef.current.forEach((u) => URL.revokeObjectURL(u.preview))
    uploadsRef.current = []
    setUploads([])
    setNotice(null)
    reload()
  }, [houseId, reload])

  // ---------- uploads ----------

  const pending = uploads.filter((u) => u.status === "queued" || u.status === "uploading").length
  const free = MAX_IMAGES - images.length - pending

  // The queue lives in a ref (read synchronously by the upload workers) and is mirrored into
  // state for rendering.
  const uploadsRef = useRef([])
  const updateUploads = useCallback((fn) => {
    uploadsRef.current = fn(uploadsRef.current)
    setUploads(uploadsRef.current)
  }, [])
  const patchUpload = useCallback(
    (id, patch) => updateUploads((list) => list.map((u) => (u.id === id ? { ...u, ...patch } : u))),
    [updateUploads]
  )

  const runQueue = useCallback(async () => {
    if (queueRunning.current) return
    queueRunning.current = true
    const worker = async () => {
      for (;;) {
        const item = uploadsRef.current.find((u) => u.status === "queued")
        if (!item) return
        patchUpload(item.id, { status: "uploading", progress: 0 })
        try {
          const data = await uploadImage(houseId, item.file, (progress) => patchUpload(item.id, { progress }))
          patchUpload(item.id, { status: "done", progress: 100 })
          if (data.house) applyHouse(data.house)
        } catch (e) {
          if (e.status === 401) onError(e)
          patchUpload(item.id, { status: "error", error: e.message })
        }
      }
    }
    await Promise.all(Array.from({ length: CONCURRENCY }, worker))
    queueRunning.current = false
    await reload()
    onChanged?.()
    const list = uploadsRef.current
    const failed = list.filter((u) => u.status === "error").length
    const done = list.filter((u) => u.status === "done").length
    if (done || failed) say(failed ? "error" : "success", `${done} photo${done === 1 ? "" : "s"} uploaded${failed ? `, ${failed} failed (see below)` : ""}.`)
    list.filter((u) => u.status === "done").forEach((u) => URL.revokeObjectURL(u.preview))
    updateUploads((items) => items.filter((u) => u.status !== "done"))
  }, [houseId, applyHouse, onError, reload, say, onChanged, patchUpload, updateUploads])

  const addFiles = (fileList) => {
    const files = Array.from(fileList || [])
    if (!files.length) return
    const accepted = []
    const rejected = []
    let room = free
    for (const file of files) {
      if (!ACCEPTED_TYPES.includes(file.type)) rejected.push(`${file.name}: only JPG, PNG or WebP`)
      else if (file.size > MAX_UPLOAD_MB * 1024 * 1024) rejected.push(`${file.name}: larger than ${MAX_UPLOAD_MB} MB`)
      else if (room <= 0) rejected.push(`${file.name}: gallery full (${MAX_IMAGES} max)`)
      else {
        room -= 1
        accepted.push({ id: ++uploadSeq, file, name: file.name, preview: URL.createObjectURL(file), progress: 0, status: "queued" })
      }
    }
    if (rejected.length) say("error", `Not added: ${rejected.slice(0, 4).join("; ")}${rejected.length > 4 ? ` and ${rejected.length - 4} more` : ""}.`)
    if (accepted.length) {
      updateUploads((list) => [...list, ...accepted])
      runQueue()
    }
  }

  const dismissUpload = (id) => {
    const item = uploadsRef.current.find((u) => u.id === id)
    if (item) URL.revokeObjectURL(item.preview)
    updateUploads((list) => list.filter((u) => u.id !== id))
  }

  const retryUpload = (id) => {
    patchUpload(id, { status: "queued", error: null, progress: 0 })
    runQueue()
  }

  // ---------- image actions ----------

  const withBusy = async (imageId, state, action) => {
    setBusyImage((b) => ({ ...b, [imageId]: state }))
    try {
      await action()
      onChanged?.()
    } catch (e) {
      handleError(e)
    } finally {
      setBusyImage((b) => {
        const next = { ...b }
        delete next[imageId]
        return next
      })
    }
  }

  const makeCover = (image) =>
    withBusy(image.image_id, "cover", async () => {
      const data = await setPrimaryImage(houseId, image.image_id)
      applyHouse(data.house)
      say("success", "Cover photo updated.")
    })

  const doDelete = async () => {
    const image = confirm
    await withBusy(image.image_id, "delete", async () => {
      const data = await deleteImage(houseId, image.image_id)
      applyHouse(data.house)
      say("success", "Photo deleted.")
    })
    setConfirm(null)
  }

  const startReplace = (image) => {
    replaceTarget.current = image
    replaceInput.current.value = ""
    replaceInput.current.click()
  }

  const onReplaceFile = (e) => {
    const file = e.target.files?.[0]
    const image = replaceTarget.current
    if (!file || !image) return
    if (!ACCEPTED_TYPES.includes(file.type)) return say("error", "Only JPG, PNG or WebP images can be used.")
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return say("error", `The image is larger than ${MAX_UPLOAD_MB} MB.`)
    withBusy(image.image_id, "replace:0", async () => {
      const data = await replaceImage(houseId, image.image_id, file, (p) => setBusyImage((b) => ({ ...b, [image.image_id]: `replace:${p}` })))
      applyHouse(data.house)
      say("success", "Photo replaced.")
    })
  }

  // ---------- ordering ----------

  const saveOrder = async (next, previous) => {
    if (next.map((i) => i.image_id).join() === previous.map((i) => i.image_id).join()) return
    try {
      const data = await reorderImages(houseId, next.map((i) => i.image_id))
      applyHouse(data.house)
      say("success", "Order saved.")
      onChanged?.()
    } catch (e) {
      setImages(previous)
      handleError(e)
      if (e.status === 409) reload()
    }
  }

  const move = (index, delta) => {
    const target = index + delta
    if (target < 0 || target >= images.length) return
    const previous = images
    const next = [...images]
    ;[next[index], next[target]] = [next[target], next[index]]
    setImages(next)
    saveOrder(next, previous)
  }

  const onTileDragStart = (e, image) => {
    setDragId(image.image_id)
    orderBeforeDrag.current = images
    e.dataTransfer.effectAllowed = "move"
    e.dataTransfer.setData("text/plain", image.image_id)
  }

  const onTileDragOver = (e, overImage) => {
    if (!dragId) return
    e.preventDefault()
    if (overImage.image_id === dragId) return
    setImages((list) => {
      const from = list.findIndex((i) => i.image_id === dragId)
      const to = list.findIndex((i) => i.image_id === overImage.image_id)
      if (from < 0 || to < 0) return list
      const next = [...list]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next
    })
  }

  const onTileDragEnd = () => {
    if (!dragId) return
    setDragId(null)
    const previous = orderBeforeDrag.current
    orderBeforeDrag.current = null
    if (previous) saveOrder(imagesRef.current, previous)
  }

  // ---------- drop zone ----------

  const onZoneDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    if (dragId) return
    addFiles(e.dataTransfer.files)
  }

  if (loadError) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center text-white">
        <AlertTriangle className="text-amber-300" size={32} />
        <p className="mt-3">{loadError}</p>
        <button type="button" onClick={reload} className="mt-4 rounded-full bg-white/10 px-4 py-2 text-sm hover:bg-white/20">
          Try again
        </button>
      </div>
    )
  }

  if (!house) {
    return (
      <div className="flex h-full items-center justify-center text-slate-400">
        <Loader2 className="animate-spin" size={28} />
      </div>
    )
  }

  const pct = Math.round((images.length / MAX_IMAGES) * 100)
  const full = free <= 0

  return (
    <div className="p-4 text-white sm:p-6">
      <input ref={fileInput} type="file" accept={ACCEPTED_TYPES.join(",")} multiple hidden onChange={(e) => (addFiles(e.target.files), (e.target.value = ""))} />
      <input ref={replaceInput} type="file" accept={ACCEPTED_TYPES.join(",")} hidden onChange={onReplaceFile} />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {onBack && (
            <button type="button" onClick={onBack} className="mb-3 inline-flex items-center gap-1 text-sm text-slate-300 hover:text-white lg:hidden">
              <ArrowLeft size={15} /> Back to search
            </button>
          )}
          <p className="text-sm text-slate-400">
            {houseCode(house)} · {house.size_label}
            {!house.is_listed && <span className="ml-2 rounded bg-red-500/20 px-2 py-0.5 text-xs text-red-200">Not in the sheet (hidden)</span>}
          </p>
          <h2 className="text-2xl font-bold">
            House {house.house_number}, {house.area}
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            {house.price_label}
            {house.beds && ` · ${house.beds} beds`}
            {house.baths && ` · ${house.baths} baths`}
            {house.house_type && ` · ${house.house_type}`}
          </p>
          {house.remarks && <p className="mt-1 text-sm text-slate-400">{house.remarks}</p>}
        </div>
        {house.is_listed && (
          <Link href={`/properties/houses/${house.house_id}`} target="_blank" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">
            View on website <ExternalLink size={14} />
          </Link>
        )}
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">
            {images.length}/{MAX_IMAGES} photos
          </span>
          {images.length < RECOMMENDED_MIN && <span className="text-amber-300">Add at least {RECOMMENDED_MIN} photos for a complete gallery</span>}
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
          <div className={`h-full rounded-full transition-all ${full ? "bg-amber-400" : "bg-blue-500"}`} style={{ width: `${pct}%` }} />
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className={`mt-4 flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${notice.type === "error" ? "bg-red-500/15 text-red-100 ring-1 ring-red-500/30" : "bg-emerald-500/15 text-emerald-100 ring-1 ring-emerald-500/30"}`}>
          {notice.type === "error" ? <AlertTriangle size={17} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={17} className="mt-0.5 shrink-0" />}
          <span className="flex-1">{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss" className="opacity-70 hover:opacity-100">
            <X size={16} />
          </button>
        </div>
      )}

      <div
        onDragOver={(e) => {
          if (dragId) return
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onZoneDrop}
        onClick={() => !full && fileInput.current.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && !full && fileInput.current.click()}
        aria-disabled={full}
        className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition ${
          full ? "cursor-not-allowed border-white/10 opacity-50" : dragOver ? "border-blue-400 bg-blue-500/10" : "border-white/15 hover:border-blue-400/60 hover:bg-white/5"
        }`}>
        <UploadCloud size={34} className="text-blue-400" />
        <p className="mt-2 font-semibold">{full ? "Gallery is full" : "Drop photos here or click to choose"}</p>
        <p className="mt-1 text-xs text-slate-400">
          JPG, PNG or WebP, up to {MAX_UPLOAD_MB} MB each. {full ? "Delete a photo to add another." : `You can add ${free} more.`}
        </p>
      </div>

      {uploads.length > 0 && (
        <ul className="mt-4 space-y-2">
          {uploads.map((u) => (
            <li key={u.id} className="flex items-center gap-3 rounded-xl bg-white/5 p-2 ring-1 ring-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u.preview} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{u.name}</p>
                {u.status === "error" ? (
                  <p className="text-xs text-red-300">{u.error}</p>
                ) : (
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className={`h-full rounded-full transition-all ${u.status === "done" ? "bg-emerald-400" : "bg-blue-500"}`} style={{ width: `${u.status === "queued" ? 0 : u.progress}%` }} />
                  </div>
                )}
              </div>
              <span className="w-20 text-right text-xs text-slate-400">
                {u.status === "queued" && "Waiting"}
                {u.status === "uploading" && (u.progress < 100 ? `${u.progress}%` : "Processing")}
                {u.status === "done" && "Done"}
              </span>
              {u.status === "error" && (
                <>
                  <button type="button" onClick={() => retryUpload(u.id)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="Retry upload" disabled={full}>
                    <RefreshCw size={15} />
                  </button>
                  <button type="button" onClick={() => dismissUpload(u.id)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="Dismiss">
                    <X size={15} />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {images.length > 0 ? (
        <>
          <p className="mt-6 text-xs text-slate-400">Drag photos to reorder (or use the arrows). The starred photo is the cover shown on the property card.</p>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {images.map((image, index) => {
              const busy = busyImage[image.image_id]
              const replacing = busy?.startsWith("replace:")
              return (
                <li
                  key={image.image_id}
                  draggable={!busy}
                  onDragStart={(e) => onTileDragStart(e, image)}
                  onDragOver={(e) => onTileDragOver(e, image)}
                  onDrop={(e) => e.preventDefault()}
                  onDragEnd={onTileDragEnd}
                  className={`group relative overflow-hidden rounded-xl bg-slate-900 ring-2 transition ${
                    image.is_primary ? "ring-amber-400" : "ring-white/10"
                  } ${dragId === image.image_id ? "scale-95 opacity-50" : ""}`}>
                  <div className="relative aspect-[4/3]">
                    <HouseImage src={image.thumb} alt={`Photo ${index + 1}`} className="h-full w-full object-cover" />
                    <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs">
                      <GripVertical size={12} className="cursor-grab" /> {index + 1}
                    </span>
                    {image.is_primary && (
                      <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-xs font-semibold text-slate-900">
                        <Star size={11} fill="currentColor" /> Cover
                      </span>
                    )}
                    {busy && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 text-xs">
                        <Loader2 className="animate-spin" size={22} />
                        {replacing && <span>{busy.split(":")[1] < 100 ? `Uploading ${busy.split(":")[1]}%` : "Processing"}</span>}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-1 p-1.5">
                    <div className="flex">
                      <button type="button" onClick={() => move(index, -1)} disabled={index === 0 || !!busy} className="rounded-md p-1.5 hover:bg-white/10 disabled:opacity-25" aria-label="Move earlier">
                        <ArrowLeft size={15} />
                      </button>
                      <button type="button" onClick={() => move(index, 1)} disabled={index === images.length - 1 || !!busy} className="rounded-md p-1.5 hover:bg-white/10 disabled:opacity-25" aria-label="Move later">
                        <ArrowRight size={15} />
                      </button>
                    </div>
                    <div className="flex">
                      {!image.is_primary && (
                        <button type="button" onClick={() => makeCover(image)} disabled={!!busy} className="rounded-md p-1.5 text-amber-300 hover:bg-white/10" title="Make cover" aria-label="Make cover photo">
                          <Star size={15} />
                        </button>
                      )}
                      <button type="button" onClick={() => startReplace(image)} disabled={!!busy} className="rounded-md p-1.5 hover:bg-white/10" title="Replace" aria-label="Replace photo">
                        <RefreshCw size={15} />
                      </button>
                      <button type="button" onClick={() => setConfirm(image)} disabled={!!busy} className="rounded-md p-1.5 text-red-300 hover:bg-red-500/20" title="Delete" aria-label="Delete photo">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      ) : (
        uploads.length === 0 && <p className="mt-6 text-center text-sm text-slate-400">No photos yet. Visitors currently see the default image for this house.</p>
      )}

      {confirm && (
        <ConfirmDelete
          image={confirm}
          isLast={images.length === 1}
          busy={busyImage[confirm.image_id] === "delete"}
          onCancel={() => setConfirm(null)}
          onConfirm={doDelete}
        />
      )}
    </div>
  )
}
