import { getPlantProfile, IRRIGATION_EFFICIENCY, SOIL_STORAGE_MM_PER_METER } from "./profiles"
import type {
  Confidence,
  GrowthStage,
  LastWatered,
  PlanAction,
  PlanInput,
  PlanResult,
  SoilCondition,
  SoilProfile,
  WeatherDay,
} from "./types"

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

export function interpolateUsdaStorage(soil: SoilProfile, rootDepthM: number): number | null {
  const points = [
    [0.25, soil.aws25Mm],
    [0.5, soil.aws50Mm],
    [1, soil.aws100Mm],
    [1.5, soil.aws150Mm],
  ].filter((point): point is [number, number] => Number.isFinite(point[1]))

  if (!points.length) return null
  if (rootDepthM <= points[0][0]) return (points[0][1] * rootDepthM) / points[0][0]
  const last = points[points.length - 1]
  if (rootDepthM >= last[0]) return last[1]

  for (let index = 1; index < points.length; index += 1) {
    const high = points[index]
    const low = points[index - 1]
    if (rootDepthM <= high[0]) {
      const ratio = (rootDepthM - low[0]) / (high[0] - low[0])
      return low[1] + (high[1] - low[1]) * ratio
    }
  }
  return last[1]
}

export function getTotalAvailableWater(soil: SoilProfile, rootDepthM: number): number {
  if (soil.source === "usda") {
    const usdaStorage = interpolateUsdaStorage(soil, rootDepthM)
    if (usdaStorage !== null) return clamp(usdaStorage, 8, 260)
  }
  return clamp(SOIL_STORAGE_MM_PER_METER[soil.texture] * rootDepthM, 8, 260)
}

export function getInitialDepletionFraction(
  condition: SoilCondition,
  lastWatered: LastWatered,
): { fraction: number; confidence: Confidence } {
  if (condition === "wet") return { fraction: 0.1, confidence: "high" }
  if (condition === "damp") return { fraction: 0.3, confidence: "high" }
  if (condition === "dry") return { fraction: 0.6, confidence: "high" }

  const byLastWatered: Record<LastWatered, number> = {
    today: 0.15,
    "one-two": 0.3,
    "three-four": 0.5,
    "five-plus": 0.7,
    unknown: 0.4,
  }
  return { fraction: byLastWatered[lastWatered], confidence: lastWatered === "unknown" ? "low" : "medium" }
}

function actionHeadline(action: PlanAction): string {
  if (action === "water") return "Water today."
  if (action === "wait") return "Wait for the rain."
  if (action === "check") return "Check the soil before watering."
  return "You can skip watering today."
}

function stageFor(profileId: string, stageId: GrowthStage) {
  const profile = getPlantProfile(profileId)
  return profile.stages.find((stage) => stage.id === stageId) ?? profile.stages[1]
}

export function buildWaterPlan(input: PlanInput, weather: WeatherDay[]): PlanResult {
  if (weather.length < 1) throw new Error("Weather data is required to build a plan.")

  const profile = getPlantProfile(input.plantProfileId)
  const stage = stageFor(input.plantProfileId, input.growthStage)
  const totalAvailableWaterMm = getTotalAvailableWater(input.soil, stage.rootDepthM)
  const triggerDepletionMm = totalAvailableWaterMm * profile.depletionFraction
  const initial = getInitialDepletionFraction(input.soilCondition, input.lastWatered)
  const irrigationEfficiency = IRRIGATION_EFFICIENCY[input.wateringMethod]
  const lowConfidenceProfile =
    input.plantProfileId === "other" ||
    (input.soil.source === "manual" && input.soil.texture === "unknown")
  const resultConfidence: Confidence =
    initial.confidence === "low" || lowConfidenceProfile
      ? "low"
      : initial.confidence === "medium" || input.soil.source === "manual"
        ? "medium"
        : "high"

  let depletionMm = totalAvailableWaterMm * initial.fraction
  const days = weather.slice(0, 7).map((day) => {
    const cropUseMm = Math.max(0, day.et0Mm * stage.coefficient)
    const deficitBeforeRain = clamp(depletionMm + cropUseMm, 0, totalAvailableWaterMm)
    const effectiveRainMm = Math.min(Math.max(0, day.rainMm), deficitBeforeRain)
    depletionMm = clamp(deficitBeforeRain - effectiveRainMm, 0, totalAvailableWaterMm)

    const projectedAfterRain = depletionMm
    const nearThreshold = Math.abs(projectedAfterRain - triggerDepletionMm) <= totalAvailableWaterMm * 0.1
    const rainWillHelp =
      day.rainProbability >= 60 &&
      deficitBeforeRain >= triggerDepletionMm &&
      projectedAfterRain < triggerDepletionMm
    let action: PlanAction = "skip"
    let reason = "The soil reserve should stay above the stress point today."
    let irrigationDepthMm = 0
    let confidence = resultConfidence

    if (day.temperatureMinC <= 1) {
      action = "skip"
      reason = "Temperatures may reach freezing, so watering is not recommended."
    } else if (resultConfidence === "low" && nearThreshold) {
      action = "check"
      reason = "The estimate is close to the watering point. Feel the soil a few inches down before deciding."
    } else if (rainWillHelp) {
      action = "wait"
      reason = "Expected rain should keep the soil reserve above the watering point."
      confidence = day.rainProbability >= 75 ? confidence : "medium"
    } else if (projectedAfterRain >= triggerDepletionMm) {
      action = "water"
      const targetDepletion = totalAvailableWaterMm * 0.15
      const netDepthMm = Math.max(0, projectedAfterRain - targetDepletion)
      irrigationDepthMm = netDepthMm / irrigationEfficiency
      depletionMm = clamp(projectedAfterRain - netDepthMm, 0, totalAvailableWaterMm)
      reason =
        day.rainMm > 0
          ? "The expected rain is not enough to restore the root-zone reserve."
          : "The projected soil reserve reaches the watering point today."
    } else if (day.rainMm >= 2) {
      action = "skip"
      reason = "Expected rain should keep the soil reserve in a comfortable range."
    }

    const volumeLiters = irrigationDepthMm * input.areaSquareMeters
    const runtimeMinutes =
      input.flowLitersPerMinute && input.flowLitersPerMinute > 0
        ? volumeLiters / input.flowLitersPerMinute
        : undefined

    return {
      date: day.date,
      action,
      reason,
      confidence,
      cropUseMm,
      rainMm: day.rainMm,
      irrigationDepthMm,
      volumeLiters,
      runtimeMinutes,
      reservePercent: Math.round(100 - (depletionMm / totalAvailableWaterMm) * 100),
      depletionMm,
    }
  })

  const first = days[0]
  const warnings: string[] = []
  if (/poorly|very poorly/i.test(input.soil.drainageClass ?? "") || input.soil.hydrologicGroup?.includes("D")) {
    warnings.push("This soil may drain slowly. Split a long watering into two shorter rounds.")
  }
  if (
    input.wateringMethod === "sprinkler" &&
    weather.some((day) => day.windMaxKph >= 24)
  ) {
    warnings.push("Wind may carry sprinkler water away from the intended area. Use a calmer morning if possible.")
  }
  if (first.irrigationDepthMm > 25) {
    warnings.push("The recommended depth is substantial. Apply it in shorter cycles so the water has time to soak in.")
  }
  if (resultConfidence === "low") {
    warnings.push("This plan uses broad soil or plant assumptions. A quick soil check will make today’s decision safer.")
  }

  const summary =
    first.action === "water"
      ? `Apply water during the cooler morning hours. ${first.reason}`
      : first.action === "wait"
        ? `Hold off for now. ${first.reason}`
        : first.action === "check"
          ? first.reason
          : `No watering is planned for today. ${first.reason}`

  return {
    headline: actionHeadline(first.action),
    summary,
    confidence: resultConfidence,
    totalAvailableWaterMm,
    triggerDepletionMm,
    days,
    warnings,
    assumptions: [
      `${profile.label} at the “${stage.label}” stage uses a crop coefficient of ${stage.coefficient.toFixed(2)}.`,
      `The active root depth is estimated at ${stage.rootDepthM.toFixed(2)} meters.`,
      `The watering method is modeled at ${Math.round(irrigationEfficiency * 100)} percent delivery efficiency.`,
      "Rain is counted only up to the open water deficit, so excess rain does not create a negative balance.",
    ],
  }
}
