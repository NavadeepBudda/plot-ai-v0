import { NextResponse } from "next/server"
import { z } from "zod"

const bodySchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  countryCode: z.string().length(2),
})

const toMillimeters = (value: unknown) => {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric * 10 : undefined
}

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: "The soil request is not valid." }, { status: 400 })
  }

  if (parsed.data.countryCode.toUpperCase() !== "US") {
    return NextResponse.json({ available: false, reason: "outside-us" })
  }

  const latitude = Number(parsed.data.latitude.toFixed(6))
  const longitude = Number(parsed.data.longitude.toFixed(6))
  const point = `POINT(${longitude} ${latitude})`
  const query = [
    "SELECT TOP 1",
    "mu.mukey, mu.muname, ma.aws025wta, ma.aws050wta, ma.aws0100wta, ma.aws0150wta,",
    "ma.drclassdcd, ma.hydgrpdcd",
    `FROM SDA_Get_Mukey_from_intersection_with_WktWgs84('${point}') AS x`,
    "INNER JOIN mapunit AS mu ON mu.mukey = x.mukey",
    "LEFT JOIN muaggatt AS ma ON ma.mukey = mu.mukey",
  ].join(" ")

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 9000)

  try {
    const response = await fetch("https://sdmdataaccess.sc.egov.usda.gov/Tabular/post.rest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ format: "JSON+COLUMNNAME", query }),
      signal: controller.signal,
      cache: "no-store",
    })
    if (!response.ok) throw new Error("Soil service unavailable")
    const data = (await response.json()) as { Table?: unknown[][] }
    const rows = data.Table ?? []
    if (rows.length < 2) return NextResponse.json({ available: false, reason: "no-record" })

    const headers = rows[0].map(String)
    const row = Object.fromEntries(headers.map((header, index) => [header, rows[1][index]]))
    const name = String(row.muname ?? "Local soil")
    const aws50Mm = toMillimeters(row.aws050wta)
    if (!aws50Mm || /urban land|water|pits/i.test(name)) {
      return NextResponse.json({ available: false, reason: "incomplete-record", name })
    }

    return NextResponse.json({
      available: true,
      source: "usda",
      name,
      aws25Mm: toMillimeters(row.aws025wta),
      aws50Mm,
      aws100Mm: toMillimeters(row.aws0100wta),
      aws150Mm: toMillimeters(row.aws0150wta),
      drainageClass: row.drclassdcd ? String(row.drclassdcd) : undefined,
      hydrologicGroup: row.hydgrpdcd ? String(row.hydgrpdcd) : undefined,
    })
  } catch {
    return NextResponse.json({ available: false, reason: "service-unavailable" }, { status: 200 })
  } finally {
    clearTimeout(timeout)
  }
}
