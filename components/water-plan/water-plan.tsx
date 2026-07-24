"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { ArrowLeft, ArrowRight, Check, LocateFixed, Search } from "lucide-react"
import { buildWaterPlan } from "@/lib/water-plan/calculator"
import {
  areaToSquareMeters,
  dimensionsToSquareMeters,
  formatArea,
  formatVolume,
  gallonsPerMinuteToLiters,
} from "@/lib/water-plan/conversions"
import {
  locationLabel,
  reverseMapTilerLocation,
  searchMapTilerLocations,
} from "@/lib/water-plan/geocoding"
import { getPlantProfile, PLANT_PROFILES } from "@/lib/water-plan/profiles"
import type {
  AreaMethod,
  AreaUnit,
  GrowthStage,
  LastWatered,
  LocationChoice,
  PlanInput,
  PlanResult,
  SoilCondition,
  SoilProfile,
  SoilTexture,
  UnitSystem,
  WateringMethod,
  WeatherDay,
} from "@/lib/water-plan/types"
import { FieldMap } from "./field-map"
import { PlanResults } from "./plan-results"
import styles from "./water-plan.module.css"

const steps = ["Place and size", "Plants", "Soil", "Watering"]

const areaUnits: Array<{ value: AreaUnit; label: string }> = [
  { value: "sqft", label: "Square feet" },
  { value: "acres", label: "Acres" },
  { value: "sqm", label: "Square meters" },
  { value: "hectares", label: "Hectares" },
]

const soilChoices: Array<{ value: SoilTexture; label: string }> = [
  { value: "sandy", label: "Sandy" },
  { value: "loamy", label: "Loamy" },
  { value: "clay", label: "Clay-heavy" },
  { value: "unknown", label: "Not sure" },
]

const soilConditions: Array<{ value: SoilCondition; label: string }> = [
  { value: "dry", label: "Dry" },
  { value: "damp", label: "Slightly damp" },
  { value: "wet", label: "Wet" },
  { value: "unknown", label: "Not sure" },
]

const wateringMethods: Array<{ value: WateringMethod; label: string }> = [
  { value: "drip", label: "Drip" },
  { value: "sprinkler", label: "Sprinkler" },
  { value: "hose", label: "Hose or watering can" },
  { value: "large-system", label: "Large irrigation system" },
  { value: "unknown", label: "Not sure" },
]

const emptyManualSoil = (texture: SoilTexture): SoilProfile => ({
  source: "manual",
  name: soilChoices.find((choice) => choice.value === texture)?.label ?? "Not sure",
  texture,
  available: true,
})

function formatDay(date: string, index: number) {
  if (index === 0) return "Today"
  return new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(
    new Date(`${date}T12:00:00`),
  )
}

function actionLabel(action: string) {
  if (action === "water") return "Water"
  if (action === "wait") return "Wait"
  if (action === "check") return "Check"
  return "Skip"
}

function coordinateLabel(location: LocationChoice) {
  return `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
}

export function WaterPlan() {
  const [step, setStep] = useState(1)
  const [result, setResult] = useState<PlanResult | null>(null)
  const [planInput, setPlanInput] = useState<PlanInput | null>(null)
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("us")

  const [locationQuery, setLocationQuery] = useState("")
  const [locationResults, setLocationResults] = useState<LocationChoice[]>([])
  const [location, setLocation] = useState<LocationChoice | null>(null)
  const [locationLoading, setLocationLoading] = useState(false)
  const [locationError, setLocationError] = useState("")

  const [areaMethod, setAreaMethod] = useState<AreaMethod>("manual")
  const [manualAreaMode, setManualAreaMode] = useState<"area" | "dimensions">("area")
  const [areaValue, setAreaValue] = useState("400")
  const [areaUnit, setAreaUnit] = useState<AreaUnit>("sqft")
  const [lengthValue, setLengthValue] = useState("20")
  const [widthValue, setWidthValue] = useState("20")
  const [dimensionUnit, setDimensionUnit] = useState<"feet" | "meters">("feet")
  const [mapArea, setMapArea] = useState(0)
  const [mapSheetOpen, setMapSheetOpen] = useState(false)

  const [plantId, setPlantId] = useState("tomato-pepper")
  const [growthStage, setGrowthStage] = useState<GrowthStage>("development")

  const [usdaSoil, setUsdaSoil] = useState<SoilProfile | null>(null)
  const [soilLoading, setSoilLoading] = useState(false)
  const [soilSource, setSoilSource] = useState<"usda" | "manual">("manual")
  const [soilTexture, setSoilTexture] = useState<SoilTexture>("loamy")
  const [soilCondition, setSoilCondition] = useState<SoilCondition>("damp")
  const [lastWatered, setLastWatered] = useState<LastWatered>("unknown")

  const [wateringMethod, setWateringMethod] = useState<WateringMethod>("drip")
  const [flowValue, setFlowValue] = useState("")
  const [showFlow, setShowFlow] = useState(false)
  const [error, setError] = useState("")
  const [building, setBuilding] = useState(false)
  const [copied, setCopied] = useState(false)

  const selectedPlant = getPlantProfile(plantId)
  const mapTilerKey = process.env.NEXT_PUBLIC_MAPTILER_KEY

  const areaSquareMeters = useMemo(() => {
    if (areaMethod === "map") return mapArea
    if (manualAreaMode === "dimensions") {
      return dimensionsToSquareMeters(
        Number(lengthValue),
        Number(widthValue),
        dimensionUnit,
      )
    }
    return areaToSquareMeters(Number(areaValue), areaUnit)
  }, [
    areaMethod,
    areaUnit,
    areaValue,
    dimensionUnit,
    lengthValue,
    manualAreaMode,
    mapArea,
    widthValue,
  ])

  async function fetchSoil(nextLocation: LocationChoice) {
    if (nextLocation.countryCode !== "US") {
      setUsdaSoil(null)
      setSoilSource("manual")
      return null
    }
    setSoilLoading(true)
    try {
      const response = await fetch("/api/soil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: nextLocation.latitude,
          longitude: nextLocation.longitude,
          countryCode: nextLocation.countryCode,
        }),
      })
      const data = await response.json()
      if (!data.available) {
        setUsdaSoil(null)
        setSoilSource("manual")
        return null
      }
      const profile: SoilProfile = {
        source: "usda",
        name: data.name,
        texture: "unknown",
        aws25Mm: data.aws25Mm,
        aws50Mm: data.aws50Mm,
        aws100Mm: data.aws100Mm,
        aws150Mm: data.aws150Mm,
        drainageClass: data.drainageClass,
        hydrologicGroup: data.hydrologicGroup,
        available: true,
      }
      setUsdaSoil(profile)
      setSoilSource("usda")
      return profile
    } catch {
      setUsdaSoil(null)
      setSoilSource("manual")
      return null
    } finally {
      setSoilLoading(false)
    }
  }

  async function fallbackLocationSearch(query: string) {
    const response = await fetch(`/api/locations?q=${encodeURIComponent(query)}`)
    const data = await response.json()
    if (!response.ok) throw new Error(data.error)
    return data.results as LocationChoice[]
  }

  async function searchLocations(event: React.FormEvent) {
    event.preventDefault()
    const query = locationQuery.trim()
    if (query.length < 3) {
      setLocationError("Enter at least three characters.")
      return
    }

    setLocationLoading(true)
    setLocationError("")
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 7000)

    try {
      let matches: LocationChoice[]
      if (mapTilerKey) {
        try {
          matches = await searchMapTilerLocations(query, mapTilerKey, controller.signal)
        } catch {
          matches = await fallbackLocationSearch(query)
        }
      } else {
        matches = await fallbackLocationSearch(query)
      }
      setLocationResults(matches)
      if (!matches.length) setLocationError("We could not find that location. Check the spelling and try again.")
    } catch {
      setLocationError("Location search is unavailable right now. Please try again.")
    } finally {
      window.clearTimeout(timeout)
      setLocationLoading(false)
    }
  }

  async function chooseLocation(choice: LocationChoice) {
    const normalized = {
      ...choice,
      displayName:
        choice.displayName ||
        [choice.name, choice.admin1, choice.country].filter(Boolean).join(", "),
      timezone: choice.timezone || "auto",
    }
    setLocation(normalized)
    setLocationResults([])
    setLocationQuery(locationLabel(normalized))
    setUnitSystem(normalized.countryCode === "US" ? "us" : "metric")
    await fetchSoil(normalized)
  }

  function useCurrentLocation() {
    setLocationError("")
    if (!navigator.geolocation) {
      setLocationError("Location access is not available. Search for a location instead.")
      return
    }
    setLocationLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude
        const longitude = position.coords.longitude
        const fallback: LocationChoice = {
          name: "Current location",
          displayName: "Current location",
          country: "",
          countryCode: "",
          latitude,
          longitude,
          timezone: "auto",
        }

        try {
          if (mapTilerKey) {
            const match = await reverseMapTilerLocation(
              latitude,
              longitude,
              mapTilerKey,
            )
            if (match) {
              await chooseLocation({ ...match, latitude, longitude })
              return
            }
          }
          await chooseLocation(fallback)
        } catch {
          await chooseLocation(fallback)
        } finally {
          setLocationLoading(false)
        }
      },
      () => {
        setLocationError("We could not access your location. Search for a location instead.")
        setLocationLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
    )
  }

  function validateCurrentStep() {
    setError("")
    if (step === 1) {
      if (!location) {
        setError("Choose a location first.")
        return false
      }
      if (areaSquareMeters <= 0) {
        setError(areaMethod === "map" ? "Draw an area before continuing." : "Enter a valid area.")
        return false
      }
      if (areaSquareMeters > 100000000) {
        setError("That area is too large for one plan.")
        return false
      }
    }
    return true
  }

  function nextStep() {
    if (!validateCurrentStep()) return
    setStep((current) => Math.min(4, current + 1))
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  function previousStep() {
    setError("")
    setStep((current) => Math.max(1, current - 1))
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  function createInput(overrides?: {
    location?: LocationChoice
    areaSquareMeters?: number
    areaLabel?: string
    soil?: SoilProfile
  }): PlanInput {
    const activeLocation = overrides?.location ?? location
    if (!activeLocation) throw new Error("Choose a location first.")
    const activeArea = overrides?.areaSquareMeters ?? areaSquareMeters
    const activeSoil =
      overrides?.soil ??
      (soilSource === "usda" && usdaSoil
        ? usdaSoil
        : emptyManualSoil(soilTexture))
    const numericFlow = Number(flowValue)
    const flowLitersPerMinute =
      showFlow && Number.isFinite(numericFlow) && numericFlow > 0
        ? unitSystem === "us"
          ? gallonsPerMinuteToLiters(numericFlow)
          : numericFlow
        : undefined

    return {
      location: activeLocation,
      areaSquareMeters: activeArea,
      areaLabel: overrides?.areaLabel ?? formatArea(activeArea, unitSystem),
      areaMethod,
      plantProfileId: plantId,
      growthStage,
      soil: activeSoil,
      soilCondition,
      lastWatered,
      wateringMethod,
      flowLitersPerMinute,
      unitSystem,
    }
  }

  async function runPlan(input: PlanInput) {
    setBuilding(true)
    setError("")
    try {
      const params = new URLSearchParams({
        lat: String(input.location.latitude),
        lon: String(input.location.longitude),
        timezone: input.location.timezone || "auto",
      })
      const response = await fetch(`/api/weather?${params}`)
      const data = await response.json()
      if (!response.ok || !data.days?.length) throw new Error(data.error)
      const nextWeather: WeatherDay[] = data.days
      setPlanInput(input)
      setResult(buildWaterPlan(input, nextWeather))
      setUnitSystem(input.unitSystem)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch {
      setError("PlotAI could not load the weather. Try again or open the example.")
    } finally {
      setBuilding(false)
    }
  }

  async function buildPlan() {
    await runPlan(createInput())
  }

  async function loadSample() {
    const sampleLocation: LocationChoice = {
      name: "Ames",
      displayName: "Ames, Iowa, United States",
      admin1: "Iowa",
      country: "United States",
      countryCode: "US",
      latitude: 42,
      longitude: -93.5,
      timezone: "America/Chicago",
    }
    setLocation(sampleLocation)
    setLocationQuery(sampleLocation.displayName)
    setAreaMethod("manual")
    setManualAreaMode("area")
    setAreaValue("400")
    setAreaUnit("sqft")
    setPlantId("tomato-pepper")
    setGrowthStage("development")
    setSoilCondition("damp")
    setWateringMethod("drip")
    setShowFlow(false)
    setUnitSystem("us")
    const sampleSoil =
      (await fetchSoil(sampleLocation)) ??
      ({
        source: "manual",
        name: "Loamy",
        texture: "loamy",
        available: true,
      } satisfies SoilProfile)
    await runPlan({
      location: sampleLocation,
      areaSquareMeters: areaToSquareMeters(400, "sqft"),
      areaLabel: "400 sq ft",
      areaMethod: "manual",
      plantProfileId: "tomato-pepper",
      growthStage: "development",
      soil: sampleSoil,
      soilCondition: "damp",
      lastWatered: "unknown",
      wateringMethod: "drip",
      unitSystem: "us",
    })
  }

  function reset() {
    setStep(1)
    setResult(null)
    setPlanInput(null)
    setLocation(null)
    setLocationQuery("")
    setLocationResults([])
    setAreaMethod("manual")
    setManualAreaMode("area")
    setAreaValue("400")
    setAreaUnit("sqft")
    setMapArea(0)
    setMapSheetOpen(false)
    setPlantId("tomato-pepper")
    setGrowthStage("development")
    setUsdaSoil(null)
    setSoilSource("manual")
    setSoilTexture("loamy")
    setSoilCondition("damp")
    setLastWatered("unknown")
    setWateringMethod("drip")
    setShowFlow(false)
    setFlowValue("")
    setError("")
  }

  async function copyPlan() {
    if (!result || !planInput) return
    const lines = [
      `PlotAI for ${locationLabel(planInput.location)}`,
      result.headline,
      result.summary,
      "",
      ...result.days.map(
        (day, index) =>
          `${formatDay(day.date, index)}: ${actionLabel(day.action)}${
            day.action === "water"
              ? `, ${formatVolume(day.volumeLiters, unitSystem)}`
              : ""
          }. ${day.reason}`,
      ),
    ]
    await navigator.clipboard.writeText(lines.join("\n"))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  if (result && planInput) {
    return (
      <main className={styles.app}>
        <AppHeader onReset={reset} />
        <PlanResults
          result={result}
          input={planInput}
          unitSystem={unitSystem}
          copied={copied}
          onUnitChange={setUnitSystem}
          onEdit={() => setResult(null)}
          onCopy={copyPlan}
          onPrint={() => window.print()}
          onReset={reset}
        />
      </main>
    )
  }

  return (
    <main className={styles.app}>
      <AppHeader onReset={reset} />
      <section className={styles.setupShell} aria-labelledby="step-title">
        <div className={styles.progressMeta}>
          <span>Step {step} of 4</span>
          <span>{steps[step - 1]}</span>
        </div>
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-label="Setup progress"
          aria-valuemin={1}
          aria-valuemax={4}
          aria-valuenow={step}
        >
          <span style={{ width: `${step * 25}%` }} />
        </div>

        <div className={styles.stepBody}>
          {step === 1 && (
            <>
              <div className={styles.stepHeadingRow}>
                <h1 id="step-title">Where are you watering?</h1>
                <button type="button" className={styles.sampleLink} onClick={loadSample} disabled={building}>
                  {building ? "Opening example..." : "Try an example"}
                </button>
              </div>

              <form className={styles.searchForm} onSubmit={searchLocations}>
                <label htmlFor="location-search">City, ZIP code, or street address</label>
                <div className={styles.searchRow}>
                  <div className={styles.inputIcon}>
                    <Search size={18} aria-hidden="true" />
                    <input
                      id="location-search"
                      value={locationQuery}
                      onChange={(event) => setLocationQuery(event.target.value)}
                      placeholder="Enter a location"
                      autoComplete="street-address"
                    />
                  </div>
                  <button type="submit" disabled={locationLoading}>
                    {locationLoading ? "Searching..." : "Search"}
                  </button>
                </div>
                <button type="button" className={styles.locationLink} onClick={useCurrentLocation}>
                  <LocateFixed size={16} /> Use my current location
                </button>
              </form>

              {locationError && <p className={styles.inlineError}>{locationError}</p>}
              {locationResults.length > 0 && (
                <div className={styles.locationResults} role="listbox" aria-label="Location results">
                  {locationResults.map((choice) => (
                    <button
                      type="button"
                      key={`${choice.latitude}-${choice.longitude}`}
                      onClick={() => chooseLocation(choice)}
                    >
                      <span>{locationLabel(choice)}</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}

              {location && (
                <div className={styles.selectedLocation}>
                  <strong>{locationLabel(location)}</strong>
                  <span>{coordinateLabel(location)}</span>
                </div>
              )}

              <fieldset className={styles.sectionFieldset}>
                <legend>Area</legend>
                <div className={styles.methodChoice}>
                  <OptionButton
                    selected={areaMethod === "manual"}
                    onClick={() => setAreaMethod("manual")}
                    label="Enter size"
                  />
                  <OptionButton
                    selected={areaMethod === "map"}
                    onClick={() => {
                      setAreaMethod("map")
                      if (location) setMapSheetOpen(true)
                    }}
                    label="Draw on map"
                  />
                </div>
              </fieldset>

              {areaMethod === "manual" ? (
                <div className={styles.measurePanel}>
                  <div className={styles.segmented}>
                    <button
                      type="button"
                      onClick={() => setManualAreaMode("area")}
                      className={manualAreaMode === "area" ? styles.active : ""}
                    >
                      Area
                    </button>
                    <button
                      type="button"
                      onClick={() => setManualAreaMode("dimensions")}
                      className={manualAreaMode === "dimensions" ? styles.active : ""}
                    >
                      Length and width
                    </button>
                  </div>
                  {manualAreaMode === "area" ? (
                    <div className={styles.fieldRow}>
                      <label>
                        Area
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={areaValue}
                          onChange={(event) => setAreaValue(event.target.value)}
                        />
                      </label>
                      <label>
                        Unit
                        <select value={areaUnit} onChange={(event) => setAreaUnit(event.target.value as AreaUnit)}>
                          {areaUnits.map((unit) => (
                            <option key={unit.value} value={unit.value}>{unit.label}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                  ) : (
                    <div className={styles.fieldRow}>
                      <label>
                        Length
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={lengthValue}
                          onChange={(event) => setLengthValue(event.target.value)}
                        />
                      </label>
                      <label>
                        Width
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={widthValue}
                          onChange={(event) => setWidthValue(event.target.value)}
                        />
                      </label>
                      <label>
                        Unit
                        <select
                          value={dimensionUnit}
                          onChange={(event) => setDimensionUnit(event.target.value as "feet" | "meters")}
                        >
                          <option value="feet">Feet</option>
                          <option value="meters">Meters</option>
                        </select>
                      </label>
                    </div>
                  )}
                  {areaSquareMeters > 0 && (
                    <p className={styles.areaReadout}>{formatArea(areaSquareMeters, unitSystem)}</p>
                  )}
                </div>
              ) : location ? (
                <>
                  {!mapSheetOpen && (
                    <button type="button" className={styles.mapOpenButton} onClick={() => setMapSheetOpen(true)}>
                      <span>{mapArea > 0 ? formatArea(mapArea, unitSystem) : "Open map"}</span>
                      <span>{mapArea > 0 ? "Edit" : "Draw area"}</span>
                    </button>
                  )}
                  <div
                    className={`${styles.mapExperience} ${mapSheetOpen ? styles.mapExperienceOpen : ""}`}
                    role="dialog"
                    aria-modal={mapSheetOpen ? "true" : undefined}
                    aria-label="Draw the watering area"
                  >
                    <FieldMap
                      location={location}
                      onAreaChange={setMapArea}
                      onDone={() => setMapSheetOpen(false)}
                      isOpen={mapSheetOpen}
                    />
                  </div>
                </>
              ) : (
                <p className={styles.mapPrompt}>Choose a location before opening the map.</p>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <h1 id="step-title">What are you growing?</h1>
              <div className={styles.plantGrid}>
                {PLANT_PROFILES.map((profile) => (
                  <OptionButton
                    key={profile.id}
                    selected={plantId === profile.id}
                    onClick={() => {
                      setPlantId(profile.id)
                      setGrowthStage(profile.stages[1]?.id ?? "development")
                    }}
                    label={profile.label}
                  />
                ))}
              </div>
              <fieldset className={styles.sectionFieldset}>
                <legend>Growth stage</legend>
                <div className={styles.stageGrid}>
                  {selectedPlant.stages.map((stageChoice) => (
                    <OptionButton
                      key={stageChoice.id}
                      selected={growthStage === stageChoice.id}
                      onClick={() => setGrowthStage(stageChoice.id)}
                      label={stageChoice.label}
                    />
                  ))}
                </div>
              </fieldset>
            </>
          )}

          {step === 3 && (
            <>
              <h1 id="step-title">How does the soil feel?</h1>

              {soilLoading && <p className={styles.loadingText}>Checking the local soil...</p>}
              {!soilLoading && usdaSoil && (
                <div className={styles.usdaRow}>
                  <span>
                    {soilSource === "usda" ? "Using USDA soil:" : "USDA soil:"} <strong>{usdaSoil.name}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSoilSource(soilSource === "usda" ? "manual" : "usda")}
                  >
                    {soilSource === "usda" ? "Choose manually" : "Use detected soil"}
                  </button>
                </div>
              )}

              {(!usdaSoil || soilSource === "manual") && (
                <fieldset className={styles.sectionFieldset}>
                  <legend>Soil type</legend>
                  <div className={styles.optionGrid}>
                    {soilChoices.map((choice) => (
                      <OptionButton
                        key={choice.value}
                        selected={soilSource === "manual" && soilTexture === choice.value}
                        onClick={() => {
                          setSoilSource("manual")
                          setSoilTexture(choice.value)
                        }}
                        label={choice.label}
                      />
                    ))}
                  </div>
                </fieldset>
              )}

              <fieldset className={styles.sectionFieldset}>
                <legend>Current moisture</legend>
                <div className={styles.optionGrid}>
                  {soilConditions.map((choice) => (
                    <OptionButton
                      key={choice.value}
                      selected={soilCondition === choice.value}
                      onClick={() => setSoilCondition(choice.value)}
                      label={choice.label}
                    />
                  ))}
                </div>
              </fieldset>

              {soilCondition === "unknown" && (
                <label className={styles.fullField}>
                  Last watered
                  <select value={lastWatered} onChange={(event) => setLastWatered(event.target.value as LastWatered)}>
                    <option value="today">Today</option>
                    <option value="one-two">1 to 2 days ago</option>
                    <option value="three-four">3 to 4 days ago</option>
                    <option value="five-plus">5 or more days ago</option>
                    <option value="unknown">I do not know</option>
                  </select>
                </label>
              )}
            </>
          )}

          {step === 4 && (
            <>
              <h1 id="step-title">How do you water?</h1>
              <div className={styles.wateringGrid}>
                {wateringMethods.map((method) => (
                  <OptionButton
                    key={method.value}
                    selected={wateringMethod === method.value}
                    onClick={() => setWateringMethod(method.value)}
                    label={method.label}
                  />
                ))}
              </div>

              <div className={styles.flowPanel}>
                <button type="button" onClick={() => setShowFlow((current) => !current)}>
                  {showFlow ? "Remove flow rate" : "Add flow rate"}
                </button>
                {showFlow && (
                  <label>
                    Total flow rate
                    <span className={styles.inputWithSuffix}>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={flowValue}
                        onChange={(event) => setFlowValue(event.target.value)}
                        placeholder={unitSystem === "us" ? "5" : "20"}
                      />
                      <span>{unitSystem === "us" ? "gal/min" : "L/min"}</span>
                    </span>
                  </label>
                )}
              </div>
            </>
          )}

          {error && <div className={styles.errorBanner} role="alert">{error}</div>}
        </div>

        <div className={styles.stepActions}>
          <button type="button" className={styles.backButton} onClick={previousStep} disabled={step === 1 || building}>
            <ArrowLeft size={18} /> Back
          </button>
          {step < 4 ? (
            <button type="button" className={styles.primaryButton} onClick={nextStep}>
              Continue <ArrowRight size={18} />
            </button>
          ) : (
            <button type="button" className={styles.primaryButton} onClick={buildPlan} disabled={building}>
              {building ? "Building..." : "Build my plan"} <ArrowRight size={18} />
            </button>
          )}
        </div>
      </section>
    </main>
  )
}

function AppHeader({ onReset }: { onReset: () => void }) {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.brand} aria-label="PlotAI home">PlotAI</Link>
      <button type="button" onClick={onReset}>Start over</button>
    </header>
  )
}

function OptionButton({
  selected,
  onClick,
  label,
}: {
  selected: boolean
  onClick: () => void
  label: string
}) {
  return (
    <button
      type="button"
      className={selected ? styles.selectedCard : ""}
      onClick={onClick}
      aria-pressed={selected}
    >
      <span>{label}</span>
      {selected && <Check size={16} aria-hidden="true" />}
    </button>
  )
}
