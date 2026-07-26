import { expect, test } from "@playwright/test"

test.describe("PlotAI homepage", () => {
  test("wheel scrolling advances and reverses the pinned statement without jumping", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto("/")

    const statement = page.locator("#how-it-works")
    await expect(statement).toBeVisible()

    await page.mouse.wheel(0, 1550)
    await expect
      .poll(() =>
        page
          .locator(".plotai-statement h2 span")
          .evaluateAll((phrases) =>
            phrases.map((phrase) => phrase.classList.contains("is-active")),
          ),
      )
      .toEqual([true, true, false, false])

    const pinnedPosition = await statement.evaluate((element) => ({
      bottom: element.getBoundingClientRect().bottom,
      scrollY: window.scrollY,
      top: element.getBoundingClientRect().top,
    }))
    expect(pinnedPosition.scrollY).toBeGreaterThan(0)
    expect(pinnedPosition.top).toBeLessThanOrEqual(0)
    expect(pinnedPosition.bottom).toBeGreaterThan(900)

    await page.mouse.wheel(0, 1500)
    await expect
      .poll(() =>
        page
          .locator(".plotai-statement h2 span")
          .evaluateAll((phrases) =>
            phrases.map((phrase) => phrase.classList.contains("is-active")),
          ),
      )
      .toEqual([true, true, true, true])

    await page.mouse.wheel(0, 1200)
    await expect(page.getByRole("heading", { name: "Choose the space." })).toBeVisible()

    const beforeReverse = await page.evaluate(() => window.scrollY)
    await page.mouse.wheel(0, -2000)
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeLessThan(beforeReverse)
    await expect
      .poll(() =>
        page
          .locator(".plotai-statement h2 span")
          .evaluateAll((phrases) =>
            phrases.map((phrase) => phrase.classList.contains("is-active")),
          ),
      )
      .not.toEqual([true, true, true, true])
  })

  test("short laptop screens use a more compact statement sequence", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto("/")

    const statement = page.locator("#how-it-works")
    const statementHeight = await statement.evaluate(
      (element) => element.getBoundingClientRect().height,
    )
    expect(statementHeight).toBeCloseTo(720 * 2, -1)

    await page.mouse.wheel(0, 1200)
    await expect
      .poll(() =>
        page
          .locator(".plotai-statement h2 span")
          .evaluateAll((phrases) =>
            phrases.map((phrase) => phrase.classList.contains("is-active")),
          ),
      )
      .toEqual([true, true, false, false])

    await page.mouse.wheel(0, 450)
    await expect
      .poll(() =>
        page
          .locator(".plotai-statement h2 span")
          .evaluateAll((phrases) =>
            phrases.map((phrase) => phrase.classList.contains("is-active")),
          ),
      )
      .toEqual([true, true, true, true])

    await page.mouse.wheel(0, 600)
    await expect(page.getByRole("heading", { name: "Choose the space." })).toBeVisible()

    const beforeReverse = await page.evaluate(() => window.scrollY)
    await page.mouse.wheel(0, -900)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(beforeReverse)
    await expect
      .poll(() =>
        page
          .locator(".plotai-statement h2 span")
          .evaluateAll((phrases) =>
            phrases.map((phrase) => phrase.classList.contains("is-active")),
          ),
      )
      .not.toEqual([true, true, true, true])
  })

  test("mobile keeps the statement and product stories in the natural page flow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/")

    const heroVideo = page.locator(".plotai-hero__video")
    await expect(heroVideo).toHaveAttribute("autoplay", "")
    await expect(heroVideo).toHaveAttribute("muted", "")
    await expect(heroVideo).toHaveAttribute("playsinline", "")
    await expect(heroVideo).not.toHaveAttribute("controls", "")
    await expect
      .poll(() => heroVideo.evaluate((video: HTMLVideoElement) => video.paused))
      .toBe(false)
    await expect(page.locator(".plotai-hero__poster")).toHaveClass(/is-hidden/)

    const statement = page.locator("#how-it-works")
    await statement.scrollIntoViewIfNeeded()
    const statementHeight = await statement.evaluate(
      (element) => element.getBoundingClientRect().height,
    )
    expect(statementHeight).toBeLessThan(844 * 1.5)

    await page.locator("#product-stories").scrollIntoViewIfNeeded()
    await expect(page.getByRole("heading", { name: "Choose the space." })).toBeVisible()
    await expect(page.getByRole("heading", { name: "Tell us what is growing." })).toBeVisible()
    await expect(page.getByRole("link", { name: "Ask us something else" })).toHaveCount(0)

    const firstStoryLayout = await page.locator(".plotai-story").first().evaluate((story) => {
      const media = story.querySelector(".plotai-story__media")
      const frame = story.querySelector(".plotai-story__frame")
      const copy = story.querySelector(".plotai-story__copy")
      const image = story.querySelector(".plotai-story__frame img")

      if (!media || !frame || !copy || !image) {
        throw new Error("The first product story is missing an expected element")
      }

      const mediaBox = media.getBoundingClientRect()
      const frameBox = frame.getBoundingClientRect()
      const copyBox = copy.getBoundingClientRect()

      return {
        frameRatio: frameBox.width / frameBox.height,
        imageFit: getComputedStyle(image).objectFit,
        mediaBottom: mediaBox.bottom,
        mediaWidth: mediaBox.width,
        copyTop: copyBox.top,
      }
    })

    expect(firstStoryLayout.mediaWidth).toBeGreaterThan(300)
    expect(firstStoryLayout.mediaBottom).toBeLessThanOrEqual(firstStoryLayout.copyTop)
    expect(firstStoryLayout.frameRatio).toBeCloseTo(16 / 9, 1)
    expect(firstStoryLayout.imageFit).toBe("contain")

    const documentWidth = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }))
    expect(documentWidth.scrollWidth).toBeLessThanOrEqual(documentWidth.clientWidth)
  })

  test("reduced motion removes the marquee and sticky animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto("/")

    const motionState = await page.evaluate(() => {
      const statement = document.querySelector("#how-it-works")
      const track = document.querySelector(".plotai-marquee__track")
      const phrases = Array.from(
        document.querySelectorAll(".plotai-statement h2 span"),
      )

      return {
        animationName: track ? getComputedStyle(track).animationName : null,
        phraseColors: phrases.map((phrase) => getComputedStyle(phrase).color),
        statementHeight: statement?.getBoundingClientRect().height ?? 0,
      }
    })

    expect(motionState.animationName).toBe("none")
    expect(new Set(motionState.phraseColors).size).toBe(1)
    expect(motionState.statementHeight).toBeLessThan(900 * 1.5)
  })

  test("FAQ summaries work from the keyboard", async ({ page }) => {
    await page.goto("/#faq")
    const details = page.locator(".plotai-faq details").nth(1)
    const summary = details.locator("summary")

    await summary.focus()
    await page.keyboard.press("Enter")
    await expect(details).toHaveAttribute("open", "")
  })
})
