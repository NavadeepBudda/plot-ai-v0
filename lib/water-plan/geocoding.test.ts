import { afterEach, describe, expect, it, vi } from "vitest"
import {
  reverseMapTilerLocation,
  searchMapTilerLocations,
} from "./geocoding"

const addressFeature = {
  place_name: "6195 Stables Walk, Forsyth, Georgia 30024, United States",
  center: [-84.124828, 34.069214],
  properties: { country_code: "us" },
  context: [
    { id: "region.2132", text: "Georgia", country_code: "us" },
    { id: "country.213", text: "United States", country_code: "us" },
  ],
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe("MapTiler location normalization", () => {
  it("normalizes a full street address and coordinates", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ features: [addressFeature] }), {
        status: 200,
      }),
    )

    const [location] = await searchMapTilerLocations(
      "6195 Stables Walk, Suwanee, GA",
      "test-key",
    )

    expect(location.displayName).toBe(
      "6195 Stables Walk, Forsyth, Georgia 30024, United States",
    )
    expect(location.latitude).toBeCloseTo(34.069214)
    expect(location.longitude).toBeCloseTo(-84.124828)
    expect(location.countryCode).toBe("US")
    expect(location.timezone).toBe("auto")
  })

  it("uses the first reverse-geocoding result", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ features: [addressFeature] }), {
        status: 200,
      }),
    )

    const location = await reverseMapTilerLocation(
      34.069214,
      -84.124828,
      "test-key",
    )

    expect(location?.displayName).toContain("6195 Stables Walk")
  })

  it("rejects malformed responses", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ features: [{ place_name: "Broken" }] }), {
        status: 200,
      }),
    )

    await expect(searchMapTilerLocations("Broken", "test-key")).rejects.toThrow()
  })
})
