import { readFileSync, readdirSync } from "node:fs"
import { extname, join } from "node:path"
import { describe, expect, it } from "vitest"

const roots = ["app/app", "components/water-plan", "lib/water-plan"]
const checkedExtensions = new Set([".ts", ".tsx", ".css"])

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    if (entry.name.includes(".test.")) return []
    return checkedExtensions.has(extname(entry.name)) ? [path] : []
  })
}

describe("visible copy", () => {
  it("does not use em dashes in the PlotAI watering experience", () => {
    const forbiddenCharacter = String.fromCodePoint(8212)
    for (const file of roots.flatMap(sourceFiles)) {
      expect(readFileSync(file, "utf8"), `${file} contains an em dash`).not.toContain(forbiddenCharacter)
    }
  })

  it("does not use emoji characters in PlotAI source copy", () => {
    const emojiPattern = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}]/u
    for (const file of roots.flatMap(sourceFiles)) {
      expect(readFileSync(file, "utf8"), `${file} contains an emoji`).not.toMatch(emojiPattern)
    }
  })
})
