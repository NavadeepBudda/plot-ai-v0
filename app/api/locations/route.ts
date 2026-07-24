import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

const querySchema = z.string().trim().min(3).max(120)
const locationSchema = z.object({
  name: z.string(),
  admin1: z.string().optional(),
  country: z.string(),
  country_code: z.string().length(2),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timezone: z.string(),
})
const responseSchema = z.object({ results: z.array(locationSchema).optional() })

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(request.nextUrl.searchParams.get("q") ?? "")
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter at least three characters." }, { status: 400 })
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 7000)

  try {
    const fetchLocations = async (name: string) => {
      const url = new URL("https://geocoding-api.open-meteo.com/v1/search")
      url.searchParams.set("name", name)
      url.searchParams.set("count", "5")
      url.searchParams.set("language", "en")
      url.searchParams.set("format", "json")
      const response = await fetch(url, {
        signal: controller.signal,
        next: { revalidate: 86400 },
      })
      if (!response.ok) throw new Error("Location service unavailable")
      return responseSchema.parse(await response.json()).results ?? []
    }

    const parts = parsed.data.split(",").map((part) => part.trim()).filter(Boolean)
    let results = await fetchLocations(parsed.data)
    if (!results.length && parts.length > 1) {
      results = await fetchLocations(parts[0])
      const qualifiers = parts.slice(1).map((part) => part.toLocaleLowerCase())
      const matching = results.filter((result) => {
        const searchable = [result.admin1, result.country].filter(Boolean).join(" ").toLocaleLowerCase()
        return qualifiers.every((qualifier) => searchable.includes(qualifier))
      })
      if (matching.length) results = matching
    }

    return NextResponse.json({
      results: results.slice(0, 5).map((result) => ({
        name: result.name,
        displayName: [result.name, result.admin1, result.country].filter(Boolean).join(", "),
        admin1: result.admin1,
        country: result.country,
        countryCode: result.country_code,
        latitude: result.latitude,
        longitude: result.longitude,
        timezone: result.timezone,
      })),
    })
  } catch {
    return NextResponse.json({ error: "Location search is unavailable right now." }, { status: 503 })
  } finally {
    clearTimeout(timeout)
  }
}
