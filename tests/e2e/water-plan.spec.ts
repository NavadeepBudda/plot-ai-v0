import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const weatherDays = Array.from({ length: 7 }, (_, index) => ({
  date: `2026-07-${String(23 + index).padStart(2, "0")}`,
  et0Mm: 5,
  rainMm: 0,
  rainProbability: 10,
  temperatureMinC: 18,
  temperatureMaxC: 29,
  windMaxKph: 10,
  weatherCode: 1,
}))

const addressFeature = {
  place_name: "6195 Stables Walk, Forsyth, Georgia 30024, United States",
  center: [-84.124828, 34.069214],
  properties: { country_code: "us" },
  context: [
    { id: "region.2132", text: "Georgia", country_code: "us" },
    { id: "country.213", text: "United States", country_code: "us" },
  ],
}

const amesFeature = {
  place_name: "Ames, Iowa, United States",
  center: [-93.61994, 42.03471],
  properties: { country_code: "us" },
  context: [
    { id: "region.1", text: "Iowa", country_code: "us" },
    { id: "country.1", text: "United States", country_code: "us" },
  ],
}

test.beforeEach(async ({ page }) => {
  await page.route("**/api/soil", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ available: false }),
    }),
  )
  await page.route("**/api/weather**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ days: weatherDays }),
    }),
  )
})

test("example produces a concise seven-day plan", async ({ page }) => {
  await page.goto("/app")
  await expect(page.getByText("Weather-aware watering guidance")).toHaveCount(0)
  await expect(page.getByText("Know when to water, and when to wait.")).toHaveCount(0)
  await page.getByRole("button", { name: /try an example/i }).click()
  await expect(page.getByText("The next seven days")).toBeVisible({ timeout: 15_000 })
  await expect(
    page.getByRole("heading", {
      name: /Water today|Wait for the rain|skip watering today|Check the soil before watering/,
    }),
  ).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText("Place and size")).toHaveCount(0)
  await page.getByText("How PlotAI decides").click()
  await expect(page.getByText(/Weather comes from Open-Meteo/)).toBeVisible()
  await expect(page.getByText("How the balance changes.")).toHaveCount(0)
})

test("a full street address resolves with coordinates", async ({ page }) => {
  await page.route("https://api.maptiler.com/geocoding/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ features: [addressFeature] }),
    }),
  )

  await page.goto("/app")
  await page
    .getByRole("textbox", { name: "City, ZIP code, or street address" })
    .fill("6195 Stables Walk, Suwanee, GA")
  await page.getByRole("button", { name: "Search", exact: true }).click()
  await page.getByRole("button", { name: /6195 Stables Walk/ }).click()

  await expect(page.getByText(addressFeature.place_name, { exact: true })).toBeVisible()
  await expect(page.getByText("34.06921, -84.12483")).toBeVisible()
})

test("place search falls back when MapTiler is unavailable", async ({ page }) => {
  await page.route("https://api.maptiler.com/geocoding/**", (route) => route.abort())
  await page.route("**/api/locations**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        results: [
          {
            name: "Ames",
            displayName: "Ames, Iowa, United States",
            admin1: "Iowa",
            country: "United States",
            countryCode: "US",
            latitude: 42.03471,
            longitude: -93.61994,
            timezone: "America/Chicago",
          },
        ],
      }),
    }),
  )

  await page.goto("/app")
  await page
    .getByRole("textbox", { name: "City, ZIP code, or street address" })
    .fill("Ames, Iowa")
  await page.getByRole("button", { name: "Search", exact: true }).click()

  await expect(
    page.getByRole("button", { name: "Ames, Iowa, United States" }),
  ).toBeVisible()
})

test("current location shows its coordinates", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"])
  await context.setGeolocation({
    latitude: 34.069214,
    longitude: -84.124828,
  })
  await page.route("https://api.maptiler.com/geocoding/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ features: [addressFeature] }),
    }),
  )

  await page.goto("/app")
  await page.getByRole("button", { name: "Use my current location" }).click()

  await expect(page.getByText("34.06921, -84.12483")).toBeVisible()
  await expect(page.getByText(addressFeature.place_name, { exact: true })).toBeVisible()
})

test("legacy URL redirects to the native route", async ({ page }) => {
  await page.goto("/app.html")
  await expect(page).toHaveURL(/\/app$/)
})

test("the concise result has no serious accessibility violations", async ({ page }) => {
  await page.goto("/app")
  await page.getByRole("button", { name: /try an example/i }).click()
  await expect(page.getByText("The next seven days")).toBeVisible()

  const results = await new AxeBuilder({ page }).include("main").analyze()
  const seriousViolations = results.violations.filter(
    (violation) =>
      violation.impact === "serious" || violation.impact === "critical",
  )
  expect(seriousViolations).toEqual([])
})

test("drawing starts immediately and supports clearing", async ({ page }) => {
  await page.route("https://api.maptiler.com/maps/hybrid/style.json**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        version: 8,
        name: "Test map",
        sources: {},
        layers: [
          {
            id: "background",
            type: "background",
            paint: { "background-color": "#d8e2d6" },
          },
        ],
      }),
    }),
  )
  await page.route("https://api.maptiler.com/geocoding/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ features: [amesFeature] }),
    }),
  )

  await page.goto("/app")
  await page
    .getByRole("textbox", { name: "City, ZIP code, or street address" })
    .fill("Ames, Iowa")
  await page.getByRole("button", { name: "Search", exact: true }).click()
  await page.getByRole("button", { name: "Ames, Iowa, United States" }).click()
  await page.getByRole("button", { name: "Draw on map" }).click()

  const canvas = page.locator(".maplibregl-canvas")
  await expect(canvas).toBeVisible()
  await expect(page.getByRole("button", { name: "Draw again" })).toHaveClass(/activeMapControl/)
  await canvas.scrollIntoViewIfNeeded()
  const box = await canvas.boundingBox()
  expect(box).not.toBeNull()
  if (!box) return

  const points = [
    [box.x + box.width * 0.3, box.y + box.height * 0.3],
    [box.x + box.width * 0.7, box.y + box.height * 0.3],
    [box.x + box.width * 0.7, box.y + box.height * 0.7],
    [box.x + box.width * 0.3, box.y + box.height * 0.7],
  ]
  for (const [x, y] of points) {
    await page.mouse.click(x, y)
    await page.waitForTimeout(60)
  }
  await page.keyboard.press("Enter")

  await expect(page.getByText(/m² selected/)).toBeVisible({ timeout: 10_000 })
  await expect(page.getByRole("button", { name: "Done" })).toBeEnabled()
  await page.getByRole("button", { name: "Clear" }).click()
  await expect(page.getByRole("button", { name: "Done" })).toBeDisabled()
})

test("the setup does not overflow horizontally", async ({ page }) => {
  await page.goto("/app")
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  expect(hasOverflow).toBe(false)
})
