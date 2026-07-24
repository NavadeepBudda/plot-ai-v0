import type { PlantProfile, SoilTexture, WateringMethod } from "./types"

const sourceNote = "Stage values are adapted from FAO-56 single crop coefficient guidance."

export const PLANT_PROFILES: PlantProfile[] = [
  {
    id: "tomato-pepper",
    label: "Tomatoes or peppers",
    depletionFraction: 0.4,
    sourceNote,
    stages: [
      { id: "initial", label: "Just planted", coefficient: 0.6, rootDepthM: 0.25 },
      { id: "development", label: "Actively growing", coefficient: 0.85, rootDepthM: 0.45 },
      { id: "mid", label: "Flowering or producing", coefficient: 1.15, rootDepthM: 0.7 },
      { id: "late", label: "Established or finishing", coefficient: 0.8, rootDepthM: 0.8 },
    ],
  },
  {
    id: "leafy-herbs",
    label: "Leafy greens or herbs",
    depletionFraction: 0.3,
    sourceNote,
    stages: [
      { id: "initial", label: "Just planted", coefficient: 0.7, rootDepthM: 0.15 },
      { id: "development", label: "Actively growing", coefficient: 0.9, rootDepthM: 0.25 },
      { id: "mid", label: "Ready to harvest soon", coefficient: 1, rootDepthM: 0.35 },
      { id: "late", label: "Established", coefficient: 0.95, rootDepthM: 0.35 },
    ],
  },
  {
    id: "squash-cucumber",
    label: "Squash or cucumber",
    depletionFraction: 0.5,
    sourceNote,
    stages: [
      { id: "initial", label: "Just planted", coefficient: 0.5, rootDepthM: 0.2 },
      { id: "development", label: "Actively growing", coefficient: 0.8, rootDepthM: 0.4 },
      { id: "mid", label: "Flowering or producing", coefficient: 1, rootDepthM: 0.65 },
      { id: "late", label: "Established or finishing", coefficient: 0.75, rootDepthM: 0.75 },
    ],
  },
  {
    id: "beans-peas",
    label: "Beans or peas",
    depletionFraction: 0.45,
    sourceNote,
    stages: [
      { id: "initial", label: "Just planted", coefficient: 0.4, rootDepthM: 0.2 },
      { id: "development", label: "Actively growing", coefficient: 0.8, rootDepthM: 0.4 },
      { id: "mid", label: "Flowering or producing", coefficient: 1.15, rootDepthM: 0.65 },
      { id: "late", label: "Established or finishing", coefficient: 0.35, rootDepthM: 0.7 },
    ],
  },
  {
    id: "root-vegetables",
    label: "Root vegetables",
    depletionFraction: 0.35,
    sourceNote,
    stages: [
      { id: "initial", label: "Just planted", coefficient: 0.5, rootDepthM: 0.2 },
      { id: "development", label: "Actively growing", coefficient: 0.75, rootDepthM: 0.35 },
      { id: "mid", label: "Roots are filling out", coefficient: 1.05, rootDepthM: 0.55 },
      { id: "late", label: "Ready to harvest soon", coefficient: 0.85, rootDepthM: 0.6 },
    ],
  },
  {
    id: "corn",
    label: "Corn",
    depletionFraction: 0.5,
    sourceNote,
    stages: [
      { id: "initial", label: "Just emerged", coefficient: 0.3, rootDepthM: 0.3 },
      { id: "development", label: "Actively growing", coefficient: 0.7, rootDepthM: 0.65 },
      { id: "mid", label: "Tasseling or filling grain", coefficient: 1.2, rootDepthM: 1.1 },
      { id: "late", label: "Maturing", coefficient: 0.6, rootDepthM: 1.2 },
    ],
  },
  {
    id: "soybeans",
    label: "Soybeans",
    depletionFraction: 0.5,
    sourceNote,
    stages: [
      { id: "initial", label: "Just emerged", coefficient: 0.4, rootDepthM: 0.3 },
      { id: "development", label: "Actively growing", coefficient: 0.8, rootDepthM: 0.6 },
      { id: "mid", label: "Flowering or filling pods", coefficient: 1.15, rootDepthM: 0.95 },
      { id: "late", label: "Maturing", coefficient: 0.5, rootDepthM: 1 },
    ],
  },
  {
    id: "small-grains",
    label: "Wheat or small grains",
    depletionFraction: 0.55,
    sourceNote,
    stages: [
      { id: "initial", label: "Just emerged", coefficient: 0.3, rootDepthM: 0.3 },
      { id: "development", label: "Actively growing", coefficient: 0.7, rootDepthM: 0.65 },
      { id: "mid", label: "Heading or filling grain", coefficient: 1.15, rootDepthM: 1 },
      { id: "late", label: "Maturing", coefficient: 0.4, rootDepthM: 1.1 },
    ],
  },
  {
    id: "cotton",
    label: "Cotton",
    depletionFraction: 0.6,
    sourceNote,
    stages: [
      { id: "initial", label: "Just emerged", coefficient: 0.35, rootDepthM: 0.3 },
      { id: "development", label: "Actively growing", coefficient: 0.75, rootDepthM: 0.65 },
      { id: "mid", label: "Flowering or setting bolls", coefficient: 1.15, rootDepthM: 1.1 },
      { id: "late", label: "Maturing", coefficient: 0.7, rootDepthM: 1.2 },
    ],
  },
  {
    id: "lawn",
    label: "Lawn or grass",
    depletionFraction: 0.5,
    sourceNote: "A general turf profile for planning, not a variety-specific coefficient.",
    stages: [
      { id: "initial", label: "Newly seeded or laid", coefficient: 0.9, rootDepthM: 0.15 },
      { id: "development", label: "Still establishing", coefficient: 0.85, rootDepthM: 0.2 },
      { id: "mid", label: "Established", coefficient: 0.8, rootDepthM: 0.3 },
      { id: "late", label: "Dormant or slowing", coefficient: 0.45, rootDepthM: 0.3 },
    ],
  },
  {
    id: "flowers",
    label: "Flowers",
    depletionFraction: 0.4,
    sourceNote: "A conservative general ornamental profile.",
    stages: [
      { id: "initial", label: "Just planted", coefficient: 0.6, rootDepthM: 0.2 },
      { id: "development", label: "Actively growing", coefficient: 0.8, rootDepthM: 0.3 },
      { id: "mid", label: "Flowering", coefficient: 0.95, rootDepthM: 0.4 },
      { id: "late", label: "Established", coefficient: 0.75, rootDepthM: 0.45 },
    ],
  },
  {
    id: "shrubs-trees",
    label: "Shrubs or young trees",
    depletionFraction: 0.5,
    sourceNote: "A general landscape profile. Established mature trees may need site-specific advice.",
    stages: [
      { id: "initial", label: "Recently planted", coefficient: 0.75, rootDepthM: 0.35 },
      { id: "development", label: "Still establishing", coefficient: 0.7, rootDepthM: 0.55 },
      { id: "mid", label: "Established", coefficient: 0.65, rootDepthM: 0.75 },
      { id: "late", label: "Dormant or slowing", coefficient: 0.4, rootDepthM: 0.75 },
    ],
  },
  {
    id: "other",
    label: "Something else",
    depletionFraction: 0.5,
    sourceNote: "A general planning profile used when a closer match is unavailable.",
    stages: [
      { id: "initial", label: "Just planted", coefficient: 0.55, rootDepthM: 0.25 },
      { id: "development", label: "Actively growing", coefficient: 0.8, rootDepthM: 0.45 },
      { id: "mid", label: "At peak growth", coefficient: 1, rootDepthM: 0.65 },
      { id: "late", label: "Established or finishing", coefficient: 0.7, rootDepthM: 0.7 },
    ],
  },
]

export const SOIL_STORAGE_MM_PER_METER: Record<SoilTexture, number> = {
  sandy: 60,
  loamy: 120,
  clay: 170,
  unknown: 120,
}

export const IRRIGATION_EFFICIENCY: Record<WateringMethod, number> = {
  drip: 0.9,
  sprinkler: 0.75,
  hose: 0.8,
  "large-system": 0.75,
  unknown: 0.75,
}

export const getPlantProfile = (id: string) =>
  PLANT_PROFILES.find((profile) => profile.id === id) ?? PLANT_PROFILES[PLANT_PROFILES.length - 1]
