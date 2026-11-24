"use client"

import { useCallback, useEffect, useRef } from "react"
import maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { SG_CENTER } from "@/features/core-kit/geo"
import { MAP_STYLES, useIsDark } from "@/features/core-kit/theme"
import { cx } from "@/utils/cx"

export interface MapPoint {
  id: string
  kind: "project" | "site"
  lat: number
  lng: number
  label: string
  /** Tailwind background class from the chart tokens, e.g. "bg-chart-1". */
  tone: string
}

interface MapViewProps {
  points: MapPoint[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  className?: string
}

const CLUSTER_PX = 44

interface Cluster {
  x: number
  y: number
  lat: number
  lng: number
  items: MapPoint[]
}

/** MapLibre map with pixel-distance clustering: nearby pins merge into a count bubble until you zoom in. */
export function MapView({ points, selectedId, onSelect, className }: MapViewProps) {
  const dark = useIsDark()
  const box = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markers = useRef<maplibregl.Marker[]>([])
  const live = useRef({ points, selectedId, onSelect })
  const fitted = useRef("")

  useEffect(() => {
    live.current = { points, selectedId, onSelect }
  })

  const render = useCallback(() => {
    const map = mapRef.current
    if (!map) return
    markers.current.forEach((m) => m.remove())
    markers.current = []
    const { points: pts, selectedId: sel, onSelect: pick } = live.current

    const clusters: Cluster[] = []
    for (const p of pts) {
      if (p.id === sel) continue
      const px = map.project([p.lng, p.lat])
      const hit = clusters.find((c) => Math.hypot(c.x - px.x, c.y - px.y) < CLUSTER_PX)
      if (hit) {
        hit.items.push(p)
        const n = hit.items.length
        hit.lat = (hit.lat * (n - 1) + p.lat) / n
        hit.lng = (hit.lng * (n - 1) + p.lng) / n
      } else clusters.push({ x: px.x, y: px.y, lat: p.lat, lng: p.lng, items: [p] })
    }

    const add = (el: HTMLElement, lng: number, lat: number) => {
      markers.current.push(new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(map))
    }

    for (const c of clusters) {
      if (c.items.length === 1) {
        const p = c.items[0]
        add(pin(p, false, () => pick(p.id)), p.lng, p.lat)
      } else {
        const el = document.createElement("button")
        el.type = "button"
        el.setAttribute("aria-label", `${c.items.length} locations. Zoom in.`)
        el.className =
          "flex size-9 cursor-pointer items-center justify-center rounded-full border-2 border-background-primary-default bg-accent-600 text-caption-1-semibold text-white shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        el.textContent = String(c.items.length)
        el.addEventListener("click", (e) => {
          e.stopPropagation()
          const b = new maplibregl.LngLatBounds()
          c.items.forEach((p) => b.extend([p.lng, p.lat]))
          map.fitBounds(b, { padding: 80, duration: 600, maxZoom: 16 })
        })
        add(el, c.lng, c.lat)
      }
    }
    const selected = pts.find((p) => p.id === sel)
    if (selected) add(pin(selected, true, () => pick(null)), selected.lng, selected.lat)
  }, [])

  useEffect(() => {
    if (!box.current) return
    const map = new maplibregl.Map({
      container: box.current,
      style: dark ? MAP_STYLES.dark : MAP_STYLES.light,
      center: [SG_CENTER.lng, SG_CENTER.lat],
      zoom: 10.5,
      minZoom: 3,
      maxZoom: 18,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
    })
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right")
    map.on("load", () => {
      map.resize()
      render()
    })
    map.on("moveend", render)
    map.on("click", () => live.current.onSelect(null))
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
      markers.current = []
      fitted.current = ""
    }
  }, [dark, render])

  // Points or selection changed: redraw, and refit when the visible set changes.
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const key = points.map((p) => p.id).join("|")
    if (selectedId) {
      const p = points.find((x) => x.id === selectedId)
      if (p) map.easeTo({ center: [p.lng, p.lat], zoom: Math.max(map.getZoom(), 14), duration: 600 })
    } else if (key !== fitted.current && points.length > 0) {
      fitted.current = key
      const b = new maplibregl.LngLatBounds()
      points.forEach((p) => b.extend([p.lng, p.lat]))
      map.fitBounds(b, { padding: 70, duration: 600, maxZoom: 14 })
    }
    if (map.loaded()) render()
  }, [points, selectedId, render])

  return (
    <div className={cx("overflow-hidden rounded-3xl border border-border-button-default", className)}>
      <div ref={box} className="size-full min-h-72" role="application" aria-label="Map of sites and projects" />
    </div>
  )
}

function pin(p: MapPoint, selected: boolean, onClick: () => void) {
  const el = document.createElement("button")
  el.type = "button"
  el.setAttribute("aria-label", `${p.kind === "site" ? "Site" : "Project"}: ${p.label}`)
  el.title = p.label
  el.className = cx(
    "block cursor-pointer border-2 border-background-primary-default shadow-lg outline-none transition-transform focus-visible:ring-2 focus-visible:ring-border-focus-ring",
    p.kind === "site" ? "size-5 rounded-md" : "size-5 rounded-full",
    p.tone,
    selected ? "scale-150 ring-4 ring-accent-500/40" : "hover:scale-125",
  )
  el.addEventListener("click", (e) => {
    e.stopPropagation()
    onClick()
  })
  return el
}
