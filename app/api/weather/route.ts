import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

const querySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  timezone: z.string().trim().min(1).max(80),
})
const dailySchema = z.object({
  time: z.array(z.string()).min(1),
  et0_fao_evapotranspiration: z.array(z.number().finite()).min(1),
  rain_sum: z.array(z.number().finite()).min(1),
  precipitation_probability_max: z.array(z.number().finite()).min(1),
  temperature_2m_min: z.array(z.number().finite()).min(1),
  temperature_2m_max: z.array(z.number().finite()).min(1),
  wind_speed_10m_max: z.array(z.number().finite()).min(1),
  weather_code: z.array(z.number().finite()).min(1),
})

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse({
    lat: request.nextUrl.searchParams.get("lat"),
    lon: request.nextUrl.searchParams.get("lon"),
    timezone: request.nextUrl.searchParams.get("timezone"),
  })
  if (!parsed.success) {
    return NextResponse.json({ error: "The location details are not valid." }, { status: 400 })
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)

  try {
    const latitude = Math.round(parsed.data.lat * 1000) / 1000
    const longitude = Math.round(parsed.data.lon * 1000) / 1000
    const url = new URL("https://api.open-meteo.com/v1/forecast")
    url.searchParams.set("latitude", String(latitude))
    url.searchParams.set("longitude", String(longitude))
    url.searchParams.set("timezone", parsed.data.timezone)
    url.searchParams.set("forecast_days", "7")
    url.searchParams.set(
      "daily",
      [
        "et0_fao_evapotranspiration",
        "rain_sum",
        "precipitation_probability_max",
        "temperature_2m_min",
        "temperature_2m_max",
        "wind_speed_10m_max",
        "weather_code",
      ].join(","),
    )

    const response = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 900 },
    })
    if (!response.ok) throw new Error("Weather service unavailable")
    const data = z.object({ daily: dailySchema }).parse(await response.json())
    const daily = data.daily
    const dayCount = Math.min(daily.time.length, 7)
    const series = [
      daily.et0_fao_evapotranspiration,
      daily.rain_sum,
      daily.precipitation_probability_max,
      daily.temperature_2m_min,
      daily.temperature_2m_max,
      daily.wind_speed_10m_max,
      daily.weather_code,
    ]
    if (dayCount < 1 || series.some((values) => values.length < dayCount)) {
      throw new Error("Weather response incomplete")
    }

    const days = daily.time.slice(0, dayCount).map((date, index) => ({
      date,
      et0Mm: daily.et0_fao_evapotranspiration[index],
      rainMm: daily.rain_sum[index],
      rainProbability: daily.precipitation_probability_max[index],
      temperatureMinC: daily.temperature_2m_min[index],
      temperatureMaxC: daily.temperature_2m_max[index],
      windMaxKph: daily.wind_speed_10m_max[index],
      weatherCode: daily.weather_code[index],
    }))

    return NextResponse.json({ days })
  } catch {
    return NextResponse.json(
      { error: "Weather data is unavailable right now. Please try again." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timeout)
  }
}
