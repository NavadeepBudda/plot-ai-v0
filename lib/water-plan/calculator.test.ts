import { describe, expect, it } from "vitest"
import {
  buildWaterPlan,
  getInitialDepletionFraction,
  getTotalAvailableWater,
  interpolateUsdaStorage,
} from "./calculator"
import {
  areaToSquareMeters,
  dimensionsToSquareMeters,
  gallonsPerMinuteToLiters,
} from "./conversions"
import { PLANT_PROFILES } from "./profiles"
import type { PlanInput, SoilProfile, WeatherDay } from "./types"

const location = {
  name: "Ames",
  displayName: "Ames, Iowa, United States",
  admin1: "Iowa",
  country: "United States",
  countryCode: "US",
  latitude: 42,
  longitude: -93.5,
  timezone: "America/Chicago",
}

const loam: SoilProfile = {
  source: "manual",
  name: "Loamy soil",
  texture: "loamy",
  available: true,
}

function input(overrides: Partial<PlanInput> = {}): PlanInput {
  return {
    location,
    areaSquareMeters: areaToSquareMeters(400, "sqft"),
    areaLabel: "400 sq ft",
    areaMethod: "manual",
    plantProfileId: "tomato-pepper",
    growthStage: "development",
    soil: loam,
    soilCondition: "dry",
    lastWatered: "unknown",
    wateringMethod: "drip",
    unitSystem: "us",
    ...overrides,
  }
}

function forecast(overrides: Partial<WeatherDay> = {}): WeatherDay[] {
  return Array.from({ length: 7 }, (_, index) => ({
    date: `2026-07-${String(23 + index).padStart(2, "0")}`,
    et0Mm: 5,
    rainMm: 0,
    rainProbability: 10,
    temperatureMinC: 18,
    temperatureMaxC: 29,
    windMaxKph: 10,
    weatherCode: 1,
    ...overrides,
  }))
}

describe("watering plan calculations", () => {
  it("waters dry loam when there is no rain", () => {
    const result = buildWaterPlan(input(), forecast())
    expect(result.days[0].action).toBe("water")
    expect(result.days[0].irrigationDepthMm).toBeGreaterThan(0)
    expect(result.days[0].volumeLiters).toBeGreaterThan(0)
  })

  it("skips watering when the soil is wet", () => {
    const result = buildWaterPlan(input({ soilCondition: "wet" }), forecast({ et0Mm: 2 }))
    expect(result.days[0].action).toBe("skip")
  })

  it("waits when likely rain keeps the reserve above the trigger", () => {
    const result = buildWaterPlan(
      input(),
      forecast({ rainMm: 20, rainProbability: 80 }),
    )
    expect(result.days[0].action).toBe("wait")
  })

  it("caps rain at the open root-zone deficit", () => {
    const result = buildWaterPlan(
      input({ soilCondition: "wet" }),
      forecast({ et0Mm: 0, rainMm: 200, rainProbability: 100 }),
    )
    expect(result.days[0].depletionMm).toBe(0)
    expect(result.days[0].reservePercent).toBe(100)
  })

  it("returns a soil check when broad assumptions sit near the trigger", () => {
    const result = buildWaterPlan(
      input({
        plantProfileId: "other",
        soil: { ...loam, name: "Not sure", texture: "unknown" },
        soilCondition: "unknown",
        lastWatered: "unknown",
      }),
      forecast({ et0Mm: 5 }),
    )
    expect(result.days[0].action).toBe("check")
    expect(result.confidence).toBe("low")
  })

  it("calculates runtime only when flow is available", () => {
    const withoutFlow = buildWaterPlan(input(), forecast())
    const withFlow = buildWaterPlan(input({ flowLitersPerMinute: 10 }), forecast())
    expect(withoutFlow.days[0].runtimeMinutes).toBeUndefined()
    expect(withFlow.days[0].runtimeMinutes).toBeCloseTo(withFlow.days[0].volumeLiters / 10)
  })

  it("warns sprinkler users about forecast wind", () => {
    const result = buildWaterPlan(
      input({ wateringMethod: "sprinkler" }),
      forecast({ windMaxKph: 30 }),
    )
    expect(result.warnings.join(" ")).toMatch(/Wind may carry sprinkler water/)
  })

  it("holds less available water in sand than clay-heavy soil", () => {
    const sandy = getTotalAvailableWater({ ...loam, texture: "sandy" }, 0.5)
    const clay = getTotalAvailableWater({ ...loam, texture: "clay" }, 0.5)
    expect(sandy).toBeLessThan(clay)
  })
})

describe("inputs, profiles, and conversions", () => {
  it("interpolates USDA storage to the selected root depth", () => {
    const soil: SoilProfile = {
      source: "usda",
      name: "Nicollet",
      texture: "unknown",
      available: true,
      aws25Mm: 40,
      aws50Mm: 80,
      aws100Mm: 140,
      aws150Mm: 180,
    }
    expect(interpolateUsdaStorage(soil, 0.75)).toBe(110)
  })

  it("uses the documented initial depletion estimates", () => {
    expect(getInitialDepletionFraction("wet", "unknown").fraction).toBe(0.1)
    expect(getInitialDepletionFraction("damp", "unknown").fraction).toBe(0.3)
    expect(getInitialDepletionFraction("dry", "unknown").fraction).toBe(0.6)
    expect(getInitialDepletionFraction("unknown", "five-plus").fraction).toBe(0.7)
    expect(getInitialDepletionFraction("unknown", "unknown").confidence).toBe("low")
  })

  it("converts garden and field measurements", () => {
    expect(areaToSquareMeters(1, "acres")).toBeCloseTo(4046.8564)
    expect(areaToSquareMeters(1, "hectares")).toBe(10_000)
    expect(dimensionsToSquareMeters(20, 20, "feet")).toBeCloseTo(areaToSquareMeters(400, "sqft"))
    expect(gallonsPerMinuteToLiters(1)).toBeCloseTo(3.7854)
  })

  it("keeps every plant profile versioned with four stages and a source note", () => {
    expect(PLANT_PROFILES.length).toBeGreaterThanOrEqual(13)
    for (const profile of PLANT_PROFILES) {
      expect(profile.stages).toHaveLength(4)
      expect(profile.sourceNote.length).toBeGreaterThan(10)
    }
  })
})
