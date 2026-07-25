import { expect, test } from "@playwright/test"

test.describe("PlotAI press page", () => {
  test("presents recognition sources in a clear order", async ({ page }) => {
    await page.goto("/press")

    await expect(page.getByRole("heading", { level: 1, name: "Press" })).toBeVisible()

    const articles = page.locator(".plotai-press-item")
    await expect(articles).toHaveCount(3)
    await expect(articles.nth(0).getByAltText("Office of Congressman Rich McCormick")).toBeVisible()
    await expect(articles.nth(1).getByAltText("The Lambert Post")).toBeVisible()
    await expect(articles.nth(1).getByAltText("Best of SNO")).toBeVisible()
    await expect(articles.nth(2).getByAltText("Congressional App Challenge")).toBeVisible()
    await expect(page.getByText("Official award announcement")).toHaveCount(0)
    await expect(page.getByText("Feature coverage")).toHaveCount(0)
    await expect(page.getByText("Congressional recognition")).toHaveCount(0)

    await expect(page.getByRole("link", { name: "Read the announcement" })).toHaveAttribute(
      "href",
      "https://www.congressionalappchallenge.us/24-ga06/",
    )
    await expect(page.getByRole("link", { name: "Read the original" })).toHaveAttribute(
      "href",
      "https://thelambertpost.com/news/coding-for-the-common-good-plot-ai-wins-congressional-app-challenge/",
    )
    await expect(page.getByRole("link", { name: "Read on Best of SNO" })).toHaveAttribute(
      "href",
      "https://bestofsno.com/79480/news/coding-for-the-common-good-plot-ai-wins-congressional-app-challenge/",
    )
    await expect(page.getByRole("link", { name: "View on Instagram" })).toHaveAttribute(
      "href",
      "https://www.instagram.com/p/DIUZjdAR3cQ/",
    )
    await expect(page.getByRole("link", { name: "View on X" })).toHaveAttribute(
      "href",
      "https://x.com/RepMcCormick/status/1910783520655442158",
    )
    await expect(page.locator(".plotai-press-item__meta")).toHaveCount(3)
    await expect(page.locator(".plotai-press-footer nav")).toHaveCount(0)
  })

  test("remains readable without horizontal overflow on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/press")

    const layout = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      articleWidths: Array.from(document.querySelectorAll(".plotai-press-item")).map(
        (article) => article.getBoundingClientRect().width,
      ),
    }))

    expect(layout.scrollWidth).toBe(layout.clientWidth)
    expect(layout.articleWidths).toHaveLength(3)
    layout.articleWidths.forEach((width) => {
      expect(width).toBeGreaterThan(330)
      expect(width).toBeLessThanOrEqual(350)
    })

    await expect(page.getByRole("link", { name: "Open PlotAI" })).toBeVisible()
    await expect(page.getByRole("heading", { level: 1, name: "Press" })).toBeVisible()
  })
})
