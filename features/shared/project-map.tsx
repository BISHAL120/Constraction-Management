"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { RiAddLine, RiMapPin2Fill, RiMoonLine, RiSubtractLine, RiSunLine } from "@remixicon/react"
import { IconButton } from "@/components/base/buttons/icon-button"
import { cx } from "@/utils/cx"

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

export function ProjectMap({ lat, lng, locationName, className }: ProjectMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    typeof document !== "undefined" && document.documentElement.classList.contains("dark") ? "dark" : "light",
  )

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
      const el = document.createElement("div")
      el.setAttribute("aria-label", locationName)
      el.innerHTML = `
        <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 0C6.268 0 0 6.268 0 14C0 24.5 14 36 14 36C14 36 28 24.5 28 14C28 6.268 21.732 0 14 0Z" fill="var(--color-accent-500)"/>
          <circle cx="14" cy="13" r="5" fill="var(--color-background-primary-default)"/>
        </svg>`
      new maplibregl.Marker({ element: el, anchor: "bottom" }).setLngLat([lng, lat]).addTo(map)
    })

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [lat, lng, locationName, theme])

  if (!isValidCoord(lat, lng)) return null

  return (
    <div
      className={cx(
        "project-map group relative min-h-60 overflow-hidden rounded-3xl border border-border-button-default",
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
        <div className="pointer-events-none absolute start-3 bottom-3 z-10 max-w-[calc(100%-5rem)]">
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-background-primary-default px-2.5 py-1 text-caption-1-medium text-text-primary shadow-sm">
            <RiMapPin2Fill className="size-3.5 shrink-0 text-foreground-icon-secondary" aria-hidden />
            <span className="truncate">{locationName}</span>
          </span>
        </div>
      )}

      <div className="absolute end-3 bottom-3 z-10 flex flex-col gap-1.5">
        <IconButton
          size="small"
          icon={theme === "dark" ? RiSunLine : RiMoonLine}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} map`}
          onClick={toggleTheme}
        />
        <IconButton size="small" icon={RiAddLine} aria-label="Zoom in" onClick={() => mapRef.current?.zoomIn({ duration: 300 })} />
        <IconButton size="small" icon={RiSubtractLine} aria-label="Zoom out" onClick={() => mapRef.current?.zoomOut({ duration: 300 })} />
      </div>
    </div>
  )
}
