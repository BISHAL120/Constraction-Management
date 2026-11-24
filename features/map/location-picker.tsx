"use client"

import { useEffect, useRef } from "react"
import maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { SG_CENTER } from "@/features/core-kit/geo"
import { MAP_STYLES, useIsDark } from "@/features/core-kit/theme"
import { cx } from "@/utils/cx"

interface LocationPickerProps {
  lat?: number
  lng?: number
  onChange: (lat: number, lng: number) => void
  className?: string
}

const ok = (n?: number): n is number => typeof n === "number" && Number.isFinite(n)

/** Click (or drag the pin) to choose a location. Reports lat/lng to the form. */
export function LocationPicker({ lat, lng, onChange, className }: LocationPickerProps) {
  const dark = useIsDark()
  const box = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markerRef = useRef<maplibregl.Marker | null>(null)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    if (!box.current) return
    const hasPoint = ok(lat) && ok(lng)
    const map = new maplibregl.Map({
      container: box.current,
      style: dark ? MAP_STYLES.dark : MAP_STYLES.light,
      center: [hasPoint ? lng : SG_CENTER.lng, hasPoint ? lat : SG_CENTER.lat],
      zoom: hasPoint ? 14 : 10.5,
      attributionControl: false,
      dragRotate: false,
    })
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right")

    const place = (la: number, ln: number) => {
      if (!markerRef.current) {
        const el = document.createElement("div")
        el.className = "size-5 rounded-full border-4 border-background-primary-default bg-accent-500 shadow-lg"
        markerRef.current = new maplibregl.Marker({ element: el, draggable: true }).setLngLat([ln, la]).addTo(map)
        markerRef.current.on("dragend", () => {
          const p = markerRef.current?.getLngLat()
          if (p) onChangeRef.current(Number(p.lat.toFixed(5)), Number(p.lng.toFixed(5)))
        })
      } else {
        markerRef.current.setLngLat([ln, la])
      }
    }
    if (hasPoint) place(lat, lng)

    map.on("click", (e) => {
      const la = Number(e.lngLat.lat.toFixed(5))
      const ln = Number(e.lngLat.lng.toFixed(5))
      place(la, ln)
      onChangeRef.current(la, ln)
    })
    map.on("load", () => map.resize())
    mapRef.current = map
    return () => {
      markerRef.current = null
      map.remove()
      mapRef.current = null
    }
    // The map is created once per theme; point changes are synced below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dark])

  // Sync typed coordinates onto the pin.
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ok(lat) || !ok(lng)) return
    if (markerRef.current) markerRef.current.setLngLat([lng, lat])
    else {
      const el = document.createElement("div")
      el.className = "size-5 rounded-full border-4 border-background-primary-default bg-accent-500 shadow-lg"
      markerRef.current = new maplibregl.Marker({ element: el, draggable: true }).setLngLat([lng, lat]).addTo(map)
    }
    map.easeTo({ center: [lng, lat], duration: 300 })
  }, [lat, lng])

  return (
    <div className={cx("overflow-hidden rounded-2xl border border-border-button-default", className)}>
      <div ref={box} className="h-56 w-full" role="application" aria-label="Pick a location on the map" />
    </div>
  )
}
