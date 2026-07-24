import type { Metadata } from "next"
import { WaterPlan } from "@/components/water-plan/water-plan"

export const metadata: Metadata = {
  title: "PlotAI | Build Your Watering Plan",
  description:
    "Use local weather, soil, plant needs, and the size of your growing area to build a practical seven-day watering plan.",
}

export default function PlotAIAppPage() {
  return <WaterPlan />
}
