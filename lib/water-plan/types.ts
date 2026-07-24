export type UnitSystem = "us" | "metric"
export type AreaMethod = "manual" | "map"
export type AreaUnit = "sqft" | "acres" | "sqm" | "hectares"
export type GrowthStage = "initial" | "development" | "mid" | "late"
export type SoilTexture = "sandy" | "loamy" | "clay" | "unknown"
export type SoilCondition = "dry" | "damp" | "wet" | "unknown"
export type LastWatered = "today" | "one-two" | "three-four" | "five-plus" | "unknown"
export type WateringMethod = "drip" | "sprinkler" | "hose" | "large-system" | "unknown"
export type PlanAction = "water" | "wait" | "skip" | "check"
export type Confidence = "high" | "medium" | "low"

export interface LocationChoice {
  name: string
  displayName: string
  admin1?: string
  country: string
  countryCode: string
  latitude: number
  longitude: number
  timezone: string
}

export interface SoilProfile {
  source: "usda" | "manual"
  name: string
  texture: SoilTexture
  aws25Mm?: number
  aws50Mm?: number
  aws100Mm?: number
  aws150Mm?: number
  drainageClass?: string
  hydrologicGroup?: string
  available: boolean
}

export interface PlantStage {
  id: GrowthStage
  label: string
  coefficient: number
  rootDepthM: number
}

export interface PlantProfile {
  id: string
  label: string
  depletionFraction: number
  stages: PlantStage[]
  sourceNote: string
}

export interface WeatherDay {
  date: string
  et0Mm: number
  rainMm: number
  rainProbability: number
  temperatureMinC: number
  temperatureMaxC: number
  windMaxKph: number
  weatherCode: number
}

export interface PlanInput {
  location: LocationChoice
  areaSquareMeters: number
  areaLabel: string
  areaMethod: AreaMethod
  plantProfileId: string
  growthStage: GrowthStage
  soil: SoilProfile
  soilCondition: SoilCondition
  lastWatered: LastWatered
  wateringMethod: WateringMethod
  flowLitersPerMinute?: number
  unitSystem: UnitSystem
}

export interface PlanDay {
  date: string
  action: PlanAction
  reason: string
  confidence: Confidence
  cropUseMm: number
  rainMm: number
  irrigationDepthMm: number
  volumeLiters: number
  runtimeMinutes?: number
  reservePercent: number
  depletionMm: number
}

export interface PlanResult {
  headline: string
  summary: string
  confidence: Confidence
  totalAvailableWaterMm: number
  triggerDepletionMm: number
  days: PlanDay[]
  warnings: string[]
  assumptions: string[]
}
