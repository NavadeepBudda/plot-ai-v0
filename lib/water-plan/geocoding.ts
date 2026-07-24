import { z } from "zod"
import type { LocationChoice } from "./types"

export function locationLabel(location: LocationChoice) {
  return (
    location.displayName ||
    [location.name, location.admin1, location.country].filter(Boolean).join(", ")
  )
}

const contextSchema = z.object({
  id: z.string().optional(),
  text: z.string().optional(),
  country_code: z.string().optional(),
})

const featureSchema = z.object({
  place_name: z.string(),
  center: z.tuple([z.number(), z.number()]),
  properties: z
    .object({
      country_code: z.string().optional(),
    })
    .optional(),
  context: z.array(contextSchema).optional(),
})

const responseSchema = z.object({
  features: z.array(featureSchema),
})

function contextValue(
  context: z.infer<typeof contextSchema>[] | undefined,
  prefix: string,
) {
  return context?.find((item) => item.id?.startsWith(`${prefix}.`))?.text
}

function normalizeFeature(feature: z.infer<typeof featureSchema>): LocationChoice {
  const displayName = feature.place_name
  const country = contextValue(feature.context, "country") ?? ""
  const admin1 = contextValue(feature.context, "region")
  const countryCode =
    feature.properties?.country_code ??
    feature.context?.find((item) => item.country_code)?.country_code ??
    ""

  return {
    name: displayName.split(",")[0]?.trim() || displayName,
    displayName,
    admin1,
    country,
    countryCode: countryCode.toUpperCase(),
    latitude: feature.center[1],
    longitude: feature.center[0],
    timezone: "auto",
  }
}

async function requestMapTiler(query: string, key: string, signal?: AbortSignal) {
  const url = new URL(
    `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json`,
  )
  url.searchParams.set("key", key)
  url.searchParams.set("limit", "5")
  url.searchParams.set("language", "en")
  url.searchParams.set("autocomplete", "false")

  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error("MapTiler search failed")
  return responseSchema.parse(await response.json()).features
}

export async function searchMapTilerLocations(
  query: string,
  key: string,
  signal?: AbortSignal,
) {
  const features = await requestMapTiler(query, key, signal)
  return features.map(normalizeFeature)
}

export async function reverseMapTilerLocation(
  latitude: number,
  longitude: number,
  key: string,
  signal?: AbortSignal,
) {
  const features = await requestMapTiler(`${longitude},${latitude}`, key, signal)
  return features[0] ? normalizeFeature(features[0]) : null
}
