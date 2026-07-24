"use client"

import area from "@turf/area"
import { MaplibreTerradrawControl } from "@watergis/maplibre-gl-terradraw"
import * as maplibregl from "maplibre-gl"
import { useEffect, useRef, useState } from "react"
import type { LocationChoice } from "@/lib/water-plan/types"
import styles from "./water-plan.module.css"

interface FieldMapProps {
  location: LocationChoice
  onAreaChange: (areaSquareMeters: number) => void
  onDone: () => void
  isOpen: boolean
}

export function FieldMap({
  location,
  onAreaChange,
  onDone,
  isOpen,
}: FieldMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const controlRef = useRef<MaplibreTerradrawControl | null>(null)
  const areaChangeRef = useRef(onAreaChange)
  const [selectedArea, setSelectedArea] = useState(0)
  const [mode, setMode] = useState<"draw" | "edit">("draw")
  const [message, setMessage] = useState(
    "Tap each corner, then tap the first point or press Enter.",
  )
  const key = process.env.NEXT_PUBLIC_MAPTILER_KEY

  useEffect(() => {
    areaChangeRef.current = onAreaChange
  }, [onAreaChange])

  useEffect(() => {
    if (!containerRef.current || mapRef.current || !key) return
    const supportCanvas = document.createElement("canvas")
    if (
      !supportCanvas.getContext("webgl2") &&
      !supportCanvas.getContext("webgl")
    ) {
      setMessage("This browser cannot display the map. Enter the size instead.")
      return
    }

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: `https://api.maptiler.com/maps/hybrid/style.json?key=${key}`,
      center: [location.longitude, location.latitude],
      zoom: 17,
      attributionControl: {},
      cooperativeGestures: true,
    })
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "top-right",
    )
    map.addControl(
      new maplibregl.ScaleControl({
        unit: location.countryCode === "US" ? "imperial" : "metric",
      }),
    )

    const control = new MaplibreTerradrawControl({
      modes: ["polygon", "select"],
      open: true,
    })
    map.addControl(control, "top-left")
    controlRef.current = control
    mapRef.current = map

    const updateArea = () => {
      const draw = control.getTerraDrawInstance()
      const polygons =
        draw
          ?.getSnapshot()
          .filter((feature) => feature.geometry.type === "Polygon") ?? []
      if (!polygons.length) {
        setSelectedArea(0)
        areaChangeRef.current(0)
        return
      }
      const squareMeters = area(polygons[polygons.length - 1])
      setSelectedArea(squareMeters)
      areaChangeRef.current(squareMeters)
      setMessage(`${Math.round(squareMeters).toLocaleString()} m² selected.`)
    }

    const handleFinish = () => {
      updateArea()
      window.setTimeout(() => {
        control.getTerraDrawInstance()?.setMode("select")
        setMode("edit")
      }, 0)
    }

    const connectDrawing = () => {
      const draw = control.getTerraDrawInstance()
      if (!draw) return
      draw.on("change", updateArea)
      draw.on("finish", handleFinish)
      control.activate()
      draw.setMode("polygon")
      setMode("draw")
    }

    map.on("load", connectDrawing)

    return () => {
      const draw = control.getTerraDrawInstance()
      draw?.off("change", updateArea)
      draw?.off("finish", handleFinish)
      map.off("load", connectDrawing)
      map.remove()
      mapRef.current = null
      controlRef.current = null
    }
  }, [key, location.countryCode, location.latitude, location.longitude])

  useEffect(() => {
    mapRef.current?.flyTo({
      center: [location.longitude, location.latitude],
      zoom: 17,
      essential: true,
    })
  }, [location.latitude, location.longitude])

  useEffect(() => {
    if (!isOpen) return
    const timeout = window.setTimeout(() => mapRef.current?.resize(), 80)
    return () => window.clearTimeout(timeout)
  }, [isOpen])

  function startDrawing(clearExisting: boolean) {
    controlRef.current?.activate()
    const draw = controlRef.current?.getTerraDrawInstance()
    if (!draw) return
    if (clearExisting) {
      draw.clear()
      setSelectedArea(0)
      areaChangeRef.current(0)
    }
    draw.setMode("polygon")
    setMode("draw")
    setMessage("Tap each corner, then tap the first point or press Enter.")
  }

  function editShape() {
    if (!selectedArea) return
    controlRef.current?.activate()
    controlRef.current?.getTerraDrawInstance()?.setMode("select")
    setMode("edit")
    setMessage("Tap the shape, then drag a corner to adjust it.")
  }

  if (!key) {
    return (
      <div className={styles.mapFallback} role="status">
        <strong>The satellite map is unavailable.</strong>
        <span>Close the map and enter the size instead.</span>
        <button type="button" onClick={onDone}>Close map</button>
      </div>
    )
  }

  return (
    <div className={styles.mapWrap}>
      <div className={styles.mapTopbar}>
        <strong>{selectedArea > 0 ? `${Math.round(selectedArea).toLocaleString()} m²` : "Draw the area"}</strong>
        <div>
          <button
            type="button"
            className={mode === "draw" ? styles.activeMapControl : ""}
            onClick={() => startDrawing(true)}
          >
            Draw again
          </button>
          <button
            type="button"
            className={mode === "edit" ? styles.activeMapControl : ""}
            onClick={editShape}
            disabled={!selectedArea}
          >
            Edit
          </button>
          <button type="button" onClick={() => startDrawing(true)} disabled={!selectedArea}>
            Clear
          </button>
          <button type="button" className={styles.mapDoneButton} onClick={onDone} disabled={!selectedArea}>
            Done
          </button>
        </div>
      </div>
      <div ref={containerRef} className={styles.mapCanvas} aria-label="Satellite map for drawing the watering area" />
      <p className={styles.mapMessage} aria-live="polite">{message}</p>
    </div>
  )
}
