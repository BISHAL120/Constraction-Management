"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { cn } from "@/lib/utils"
import { MapPin, Plus, Minus, Sun, Moon } from "lucide-react"

const MAP_STYLES = {
  light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
}

interface ProjectMapProps {
  lat: number
  lng: number
  locationName: string
  className?: string
}

function isValidCoord(lat: number, lng: number) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  )
}

export function ProjectMap({
  lat,
  lng,
  locationName,
  className,
}: ProjectMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const [theme, setTheme] = useState<"light" | "dark">("light")

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"))
  }, [])

  useEffect(() => {
    if (!containerRef.current || !isValidCoord(lat, lng)) return

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLES[theme],
      center: [lng, lat],
      zoom: 15,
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

      const markerEl = document.createElement("div")
      markerEl.setAttribute("aria-label", locationName)
      const markerPinColor = theme === "light" ? "#000000" : "#ffffff"
      const markerDotColor = theme === "light" ? "#ffffff" : "#000000"
      markerEl.innerHTML = `
        <div class="custom-marker">
          <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 0C6.268 0 0 6.268 0 14C0 24.5 14 36 14 36C14 36 28 24.5 28 14C28 6.268 21.732 0 14 0Z" fill="${markerPinColor}"/>
            <circle cx="14" cy="13" r="5" fill="${markerDotColor}"/>
          </svg>
          <div class="custom-marker-ring"></div>
        </div>
      `

      const el = markerEl.firstElementChild as HTMLElement | null
      if (el) {
        new maplibregl.Marker({ element: el })
          .setLngLat([lng, lat])
          .addTo(map)
      }
    })

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [lat, lng, locationName, theme])

  const handleZoomIn = () => mapRef.current?.zoomIn({ duration: 300 })
  const handleZoomOut = () => mapRef.current?.zoomOut({ duration: 300 })

  if (!isValidCoord(lat, lng)) return null

  return (
    <div
      className={cn(
        "project-map group relative min-h-[240px] overflow-hidden rounded-xl border",
        className,
      )}
    >
      <div
        ref={containerRef}
        className="h-full w-full"
        role="img"
        aria-label={`Map showing location: ${locationName}`}
      />

      {locationName && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white/90 px-2.5 py-1 text-[11px] font-medium leading-tight text-black shadow-sm backdrop-blur-sm">
            <MapPin className="size-3" aria-hidden="true" />
            {locationName}
          </span>
        </div>
      )}

      {/* Controls */}
      <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-1.5">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-8 w-8 items-center justify-center rounded-lg border bg-white shadow-md transition-colors hover:bg-neutral-100"
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} map`}
        >
          {theme === "dark" ? (
            <Sun className="size-3.5" />
          ) : (
            <Moon className="size-3.5" />
          )}
        </button>

        {/* Zoom controls */}
        <div className="flex flex-col overflow-hidden rounded-lg border bg-white shadow-md">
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
    </div>
  )
}
