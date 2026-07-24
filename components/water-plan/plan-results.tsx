"use client"

import {
  formatArea,
  formatDepth,
  formatVolume,
} from "@/lib/water-plan/conversions"
import { locationLabel } from "@/lib/water-plan/geocoding"
import { getPlantProfile } from "@/lib/water-plan/profiles"
import type {
  PlanInput,
  PlanResult,
  UnitSystem,
  WateringMethod,
} from "@/lib/water-plan/types"
import styles from "./water-plan.module.css"

const methodLabels: Record<WateringMethod, string> = {
  drip: "Drip",
  sprinkler: "Sprinkler",
  hose: "Hose or watering can",
  "large-system": "Large irrigation system",
  unknown: "Not sure",
}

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

interface PlanResultsProps {
  result: PlanResult
  input: PlanInput
  unitSystem: UnitSystem
  copied: boolean
  onUnitChange: (unit: UnitSystem) => void
  onEdit: () => void
  onCopy: () => void
  onPrint: () => void
  onReset: () => void
}

export function PlanResults({
  result,
  input,
  unitSystem,
  copied,
  onUnitChange,
  onEdit,
  onCopy,
  onPrint,
  onReset,
}: PlanResultsProps) {
  const firstDay = result.days[0]
  const plant = getPlantProfile(input.plantProfileId)
  const stage = plant.stages.find((item) => item.id === input.growthStage)

  return (
    <div className={styles.resultShell}>
      <section className={styles.resultHero} aria-labelledby="result-title">
        <div className={styles.resultHeroTop}>
          <span>Today</span>
          <div className={styles.unitToggle} aria-label="Units">
            <button
              type="button"
              className={unitSystem === "us" ? styles.active : ""}
              onClick={() => onUnitChange("us")}
            >
              US
            </button>
            <button
              type="button"
              className={unitSystem === "metric" ? styles.active : ""}
              onClick={() => onUnitChange("metric")}
            >
              Metric
            </button>
          </div>
        </div>
        <h1 id="result-title">{result.headline}</h1>
        <p>{result.summary}</p>

        {firstDay.action === "water" && (
          <dl className={styles.heroMetrics}>
            <div>
              <dt>Amount</dt>
              <dd>{formatVolume(firstDay.volumeLiters, unitSystem)}</dd>
            </div>
            <div>
              <dt>Depth</dt>
              <dd>{formatDepth(firstDay.irrigationDepthMm, unitSystem)}</dd>
            </div>
            {firstDay.runtimeMinutes && (
              <div>
                <dt>Runtime</dt>
                <dd>{Math.max(1, Math.round(firstDay.runtimeMinutes)).toLocaleString()} min</dd>
              </div>
            )}
          </dl>
        )}
      </section>

      <nav className={styles.resultActions} aria-label="Plan actions">
        <button type="button" onClick={onEdit}>Edit answers</button>
        <button type="button" onClick={onCopy}>{copied ? "Copied" : "Copy plan"}</button>
        <button type="button" onClick={onPrint}>Print or save</button>
        <button type="button" onClick={onReset}>Start over</button>
      </nav>

      {result.warnings.length > 0 && (
        <section className={styles.warningPanel} aria-labelledby="watch-title">
          <h2 id="watch-title">Keep in mind</h2>
          <ul>
            {result.warnings.map((warning) => <li key={warning}>{warning}</li>)}
          </ul>
        </section>
      )}

      <section className={styles.weekSection} aria-labelledby="week-title">
        <div className={styles.sectionHeading}>
          <h2 id="week-title">The next seven days</h2>
          <p>Check again before your next watering. Forecasts can change.</p>
        </div>
        <div className={styles.weekGrid}>
          {result.days.map((day, index) => (
            <article key={day.date} className={`${styles.dayCard} ${styles[`day_${day.action}`]}`}>
              <div className={styles.dayCardTop}>
                <span>{formatDay(day.date, index)}</span>
                <strong>{actionLabel(day.action)}</strong>
              </div>
              {day.action === "water" && (
                <span className={styles.dayAmount}>{formatVolume(day.volumeLiters, unitSystem)}</span>
              )}
              {day.rainMm > 0.1 && day.action !== "water" && (
                <span className={styles.dayAmount}>{formatDepth(day.rainMm, unitSystem)} rain</span>
              )}
              <p>{day.reason}</p>
            </article>
          ))}
        </div>
      </section>

      <details className={styles.methodology}>
        <summary>How PlotAI decides</summary>
        <div className={styles.methodologyBody}>
          <dl>
            <div><dt>Location</dt><dd>{locationLabel(input.location)}</dd></div>
            <div><dt>Area</dt><dd>{formatArea(input.areaSquareMeters, unitSystem)}</dd></div>
            <div><dt>Plants</dt><dd>{plant.label}{stage ? `, ${stage.label.toLowerCase()}` : ""}</dd></div>
            <div><dt>Soil</dt><dd>{input.soil.name}</dd></div>
            <div><dt>Watering</dt><dd>{methodLabels[input.wateringMethod]}</dd></div>
            <div><dt>Confidence</dt><dd>{result.confidence}</dd></div>
          </dl>
          <p>
            PlotAI estimates daily plant use, useful rain, and the water that the soil can hold. Weather comes from
            Open-Meteo, US soil information comes from USDA when available, and plant values follow FAO-56 planning
            guidance.
          </p>
          <p>This is a planning estimate, not a soil sensor or professional agronomic advice.</p>
        </div>
      </details>
    </div>
  )
}
