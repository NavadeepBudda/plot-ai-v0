import type { AreaUnit, UnitSystem } from "./types"

const SQFT_TO_SQM = 0.09290304
const ACRE_TO_SQM = 4046.8564224
const HECTARE_TO_SQM = 10000
const LITER_TO_GALLON = 0.2641720524
const MM_TO_INCH = 0.0393700787

export function areaToSquareMeters(value: number, unit: AreaUnit): number {
  if (!Number.isFinite(value) || value <= 0) return 0
  if (unit === "sqft") return value * SQFT_TO_SQM
  if (unit === "acres") return value * ACRE_TO_SQM
  if (unit === "hectares") return value * HECTARE_TO_SQM
  return value
}

export function dimensionsToSquareMeters(
  length: number,
  width: number,
  unit: "feet" | "meters",
): number {
  if (!Number.isFinite(length) || !Number.isFinite(width) || length <= 0 || width <= 0) return 0
  const area = length * width
  return unit === "feet" ? area * SQFT_TO_SQM : area
}

export function formatArea(areaSquareMeters: number, units: UnitSystem): string {
  if (units === "us") {
    const acres = areaSquareMeters / ACRE_TO_SQM
    if (acres >= 1) return `${acres.toLocaleString(undefined, { maximumFractionDigits: 2 })} acres`
    const squareFeet = areaSquareMeters / SQFT_TO_SQM
    return `${Math.round(squareFeet).toLocaleString()} sq ft`
  }
  if (areaSquareMeters >= HECTARE_TO_SQM) {
    return `${(areaSquareMeters / HECTARE_TO_SQM).toLocaleString(undefined, { maximumFractionDigits: 2 })} ha`
  }
  return `${Math.round(areaSquareMeters).toLocaleString()} m²`
}

export function formatVolume(liters: number, units: UnitSystem): string {
  if (units === "us") {
    const gallons = liters * LITER_TO_GALLON
    return `${gallons.toLocaleString(undefined, { maximumFractionDigits: gallons < 10 ? 1 : 0 })} gal`
  }
  return `${liters.toLocaleString(undefined, { maximumFractionDigits: liters < 10 ? 1 : 0 })} L`
}

export function formatDepth(mm: number, units: UnitSystem): string {
  if (units === "us") return `${(mm * MM_TO_INCH).toFixed(2)} in`
  return `${mm.toFixed(1)} mm`
}

export function gallonsPerMinuteToLiters(value: number): number {
  return value * 3.785411784
}
