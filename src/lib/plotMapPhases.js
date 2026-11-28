export const MAP_MIN_ZOOM = 2
export const MAP_MAX_ZOOM = 19.5
export const MAP_OVERVIEW_ZOOM = 11
export const MAP_CLOSE_ZOOM = 18
export const MAP_BLOCK_ZOOM = 16
export const MAP_AREA_ZOOM = 12.4

export const PLOT_MAP_PHASES = [
  { id: "1", name: "Phase 1", center: [74.3944, 31.4841], aliases: ["phase 1", "dha phase 1"] },
  { id: "2", name: "Phase 2", center: [74.4046, 31.4754], aliases: ["phase 2", "dha phase 2"] },
  { id: "3", name: "Phase 3", center: [74.3745, 31.4718], aliases: ["phase 3", "dha phase 3"] },
  { id: "4", name: "Phase 4", center: [74.384, 31.4613], aliases: ["phase 4", "dha phase 4"] },
  { id: "5", name: "Phase 5", center: [74.414, 31.4628], aliases: ["phase 5", "dha phase 5"] },
  { id: "6", name: "Phase 6", center: [74.4567, 31.4713], aliases: ["phase 6", "dha phase 6"] },
  { id: "7", name: "Phase 7", center: [74.484, 31.465], aliases: ["phase 7", "dha phase 7"] },
  { id: "8", name: "Phase 8", center: [74.438, 31.488], aliases: ["phase 8", "dha phase 8"] },
  { id: "9-town", name: "Phase 9 Town", center: [74.396, 31.447], aliases: ["phase 9 town", "dha phase 9 town", "dha 9 town", "9 town"] },
  { id: "9-prism", name: "Phase 9 Prism", center: [74.455, 31.423], aliases: ["phase 9 prism", "dha phase 9 prism", "dha prism 9", "9 prism"] },
  { id: "11", name: "DHA Rahbar (Phase 11)", center: [74.273, 31.385], aliases: ["phase 11", "dha phase 11", "dha rahbar", "dha rahbar phase 11"] },
  { id: "12", name: "DHA EME (Phase 12)", center: [74.212, 31.439], aliases: ["phase 12", "dha phase 12", "dha eme", "dha eme phase 12"] },
]

const LAHORE_CENTER = [74.3587, 31.5204]

function normalize(value) {
  return String(value || "")
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

export function phaseLabel(id) {
  if (id === "9-town") return "9T"
  if (id === "9-prism") return "9P"
  return id
}

export function centerForArea(area) {
  if (!area) return LAHORE_CENTER
  const normalized = normalize(area)
  const phase = PLOT_MAP_PHASES.find((item) =>
    item.aliases.some((alias) => normalize(alias) === normalized)
  )
  return phase?.center || LAHORE_CENTER
}
