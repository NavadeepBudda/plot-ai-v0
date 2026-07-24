import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { WaterPlan } from "./water-plan"

vi.mock("./field-map", () => ({
  FieldMap: () => null,
}))

const weather = {
  days: Array.from({ length: 7 }, (_, index) => ({
    date: `2026-07-${String(23 + index).padStart(2, "0")}`,
    et0Mm: 5,
    rainMm: 0,
    rainProbability: 10,
    temperatureMinC: 18,
    temperatureMaxC: 29,
    windMaxKph: 10,
    weatherCode: 1,
  })),
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("guided watering setup", () => {
  it("shows inline validation and keeps the user on the first step", async () => {
    render(<WaterPlan />)
    await userEvent.click(screen.getByRole("button", { name: /continue/i }))
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a location")
    expect(screen.getByRole("heading", { name: "Where are you watering?" })).toBeInTheDocument()
  })

  it("builds the Ames sample without requiring an account", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (request) => {
      const url =
        typeof request === "string"
          ? request
          : request instanceof URL
            ? request.toString()
            : request.url
      if (url.includes("/api/soil")) {
        return new Response(JSON.stringify({ available: false }), { status: 200 })
      }
      if (url.includes("/api/weather")) {
        return new Response(JSON.stringify(weather), { status: 200 })
      }
      throw new Error(`Unexpected request: ${url}`)
    })

    render(<WaterPlan />)
    expect(screen.queryByText(/Weather-aware watering guidance/i)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: /try an example/i }))

    await waitFor(() => {
      expect(
        screen.getByRole("heading", {
          name: /Water today|Wait for the rain|skip watering today|Check the soil before watering/,
        }),
      ).toBeInTheDocument()
    })
    expect(screen.getByText(/400 sq ft/)).toBeInTheDocument()
  })

  it("uses compact label-only plant choices", async () => {
    render(<WaterPlan />)
    expect(screen.queryByText(/Fruiting garden plants/i)).not.toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/🍅|🥬|🥒|🌱|🌽|🌾|🌻|🌳/)
  })

  it("shows a clear message when location access is denied", async () => {
    vi.stubGlobal("navigator", {
      ...navigator,
      geolocation: {
        getCurrentPosition: (
          _success: PositionCallback,
          error: PositionErrorCallback,
        ) => error({} as GeolocationPositionError),
      },
    })

    render(<WaterPlan />)
    await userEvent.click(
      screen.getByRole("button", { name: "Use my current location" }),
    )

    expect(
      await screen.findByText(
        "We could not access your location. Search for a location instead.",
      ),
    ).toBeInTheDocument()
  })
})
