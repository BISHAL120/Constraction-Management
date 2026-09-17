"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { Sun, Moon, Plus, Minus } from "lucide-react"
import type { Project } from "@/types/projects"

const MAP_STYLES = {
  light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
}

interface ProjectMapViewProps {
  projects: Project[]
  selectedProjectId: string | null
  onProjectSelect: (id: string | null) => void
  categoryProjects?: Project[]
}

export function ProjectMapView({
  projects,
  selectedProjectId,
  onProjectSelect,
  categoryProjects,
}: ProjectMapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map())
  const [theme, setTheme] = useState<"light" | "dark">("dark")

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"))
  }, [])

  // Init map once
  useEffect(() => {
    if (!containerRef.current) return

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLES[theme],
      center: [103.8198, 1.3521],
      zoom: 11,
      minZoom: 3,
      maxZoom: 18,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
    })

    map.dragPan.enable()
    map.scrollZoom.enable()
    map.doubleClickZoom.enable()
    map.touchZoomRotate.enable()

    map.on("load", () => {
      map.resize()
      // On first load, fit bounds to all projects
      fitToProjects(projects, map)
    })

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Update style when theme changes (keeps existing markers)
  useEffect(() => {
    if (!mapRef.current) return
    const center = mapRef.current.getCenter()
    const zoom = mapRef.current.getZoom()
    mapRef.current.setStyle(MAP_STYLES[theme])
    mapRef.current.once("style.load", () => {
      mapRef.current?.setCenter(center)
      mapRef.current?.setZoom(zoom)
    })
  }, [theme])

  // Rebuild markers and handle camera
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    markersRef.current.forEach((m) => m.remove())
    markersRef.current.clear()

    projects.forEach((project) => {
      if (!isFinite(project.lat) || !isFinite(project.lng)) return

      const isSelected = project.id === selectedProjectId

      const markerEl = document.createElement("div")
      markerEl.setAttribute("aria-label", project.name)
      markerEl.dataset.projectId = project.id

      markerEl.innerHTML = `
        <div class="map-marker ${isSelected ? "map-marker--selected" : ""}">
          <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 0C6.268 0 0 6.268 0 14C0 24.5 14 36 14 36C14 36 28 24.5 28 14C28 6.268 21.732 0 14 0Z" fill="#ffffff"/>
            <circle cx="14" cy="13" r="5" fill="#000000"/>
          </svg>
          ${isSelected ? '<div class="map-marker__ping"></div>' : ""}
        </div>
      `

      const el = markerEl.firstElementChild as HTMLElement | null
      if (!el) return

      el.addEventListener("click", () => {
        onProjectSelect(project.id)
      })

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([project.lng, project.lat])
        .addTo(map)

      markersRef.current.set(project.id, marker)
    })

    // Camera logic: if a project is selected, fly to it.
    // Otherwise fit to the current set.
    if (selectedProjectId) {
      const project = projects.find((p) => p.id === selectedProjectId)
      if (project && isFinite(project.lat) && isFinite(project.lng)) {
        flyToProject(map, project)
        return
      }
    }

    fitToProjects(projects, map)
  }, [projects, selectedProjectId, onProjectSelect, categoryProjects])

  const handleZoomIn = () => mapRef.current?.zoomIn({ duration: 300 })
  const handleZoomOut = () => mapRef.current?.zoomOut({ duration: 300 })

  return (
    <div className="project-map relative h-full w-full overflow-hidden rounded-xl">
      <div ref={containerRef} className="h-full w-full" role="img" aria-label="Projects map view" />
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-8 w-8 items-center justify-center rounded-lg border bg-white shadow-md transition-colors hover:bg-neutral-100"
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} map`}
        >
          {theme === "dark" ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
        </button>
      </div>
      <div className="absolute bottom-3 right-3 z-10 flex flex-col overflow-hidden rounded-lg border bg-white shadow-md">
        <button
          type="button"
          onClick={handleZoomIn}
          className="flex h-8 w-8 items-center justify-center border-b transition-colors hover:bg-neutral-100"
          aria-label="Zoom in"
        >
          <Plus className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          className="flex h-8 w-8 items-center justify-center transition-colors hover:bg-neutral-100"
          aria-label="Zoom out"
        >
          <Minus className="size-3.5" />
        </button>
      </div>
    </div>
  )
}

function flyToProject(map: maplibregl.Map, project: Project) {
  const currentCenter = map.getCenter()
  const dist =
    Math.abs(currentCenter.lat - project.lat) +
    Math.abs(currentCenter.lng - project.lng)

  // If already very close, just zoom in
  if (dist < 0.02 && map.getZoom() > 13) {
    map.flyTo({
      center: [project.lng, project.lat],
      zoom: 15,
      duration: 800,
      essential: true,
    })
    return
  }

  // Zoom out then in for dramatic effect
  const targetLng = project.lng
  const targetLat = project.lat

  map.flyTo({
    center: [targetLng, targetLat],
    zoom: 9,
    duration: 500,
    essential: true,
  })

  const onMoveEnd = () => {
    map.off("moveend", onMoveEnd)
    map.flyTo({
      center: [targetLng, targetLat],
      zoom: 15,
      duration: 700,
      essential: true,
    })
  }
  map.on("moveend", onMoveEnd)
}

function fitToProjects(projects: Project[], map: maplibregl.Map) {
  const valid = projects.filter((p) => isFinite(p.lat) && isFinite(p.lng))
  if (valid.length === 0) return

  if (valid.length === 1) {
    map.flyTo({
      center: [valid[0].lng, valid[0].lat],
      zoom: 15,
      duration: 800,
      essential: true,
    })
    return
  }

  const bounds = new maplibregl.LngLatBounds()
  valid.forEach((p) => bounds.extend([p.lng, p.lat]))
  map.fitBounds(bounds, { padding: 60, duration: 800, maxZoom: 15, essential: true })
}
