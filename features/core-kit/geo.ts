import type { Project } from "@/types/projects"
import type { Site } from "@/types/sites"

export type SiteWithGeo = Site & { lat?: number; lng?: number }

export const SG_CENTER = { lat: 1.3521, lng: 103.8198 }

const valid = (lat?: number, lng?: number) =>
  typeof lat === "number" && typeof lng === "number" && Number.isFinite(lat) && Number.isFinite(lng)

/** A site's pin: its own coordinates, else the average of its projects, else undefined. */
export function siteCoords(site: Site, projects: Project[]): { lat: number; lng: number } | undefined {
  const s = site as SiteWithGeo
  if (valid(s.lat, s.lng)) return { lat: s.lat as number, lng: s.lng as number }
  const own = projects.filter((p) => p.siteId === site.id && valid(p.lat, p.lng))
  if (own.length === 0) return undefined
  return {
    lat: own.reduce((a, p) => a + p.lat, 0) / own.length,
    lng: own.reduce((a, p) => a + p.lng, 0) / own.length,
  }
}
