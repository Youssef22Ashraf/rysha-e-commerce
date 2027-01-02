import AxeBuilder from "@axe-core/playwright"
import type { Locator, Page } from "@playwright/test"

import { expect, test } from "./fixtures"
import { coloursAreStill, problems } from "./page-checks"

const roomOf = (page: Page) => page.getByRole("region", { name: "It shines when the light goes out" })
const lightOff = (page: Page) => page.getByRole("button", { name: "Switch the light off" })
const lightOn = (page: Page) => page.getByRole("button", { name: "Switch the light on" })
const words = "In the dark, the same lines shine green."

/** How much of a picture on the page is as green and bright as the glow, in percent. */
async function glowIn(page: Page, place: Locator) {
  const picture = (await place.screenshot({ animations: "allow" })).toString("base64")
  return page.evaluate(async (picture) => {
    const bytes = Uint8Array.from(atob(picture), (letter) => letter.charCodeAt(0))
    const image = await createImageBitmap(new Blob([bytes], { type: "image/png" }))
    const canvas = new OffscreenCanvas(image.width, image.height).getContext("2d")
    canvas?.drawImage(image, 0, 0)
    const points = canvas?.getImageData(0, 0, image.width, image.height).data ?? []
    let shining = 0
    for (let i = 0; i < points.length; i += 4) {
      const [red = 0, green = 0, blue = 0] = points.slice(i, i + 3)
      if (green > 150 && green > red * 1.3 && green > blue * 1.2) shining++
    }
    return (shining / (image.width * image.height)) * 100
  }, picture)
}

/** Pictures of something that moves take long on a busy computer. */
const expectGlow = (page: Page, sheet: Locator) => expect.poll(() => glowIn(page, sheet), { timeout: 15_000 })

const scrollTo = (button: Locator) => button.evaluate((element) => element.scrollIntoView({ block: "end" }))

/** Presses the switch before the sheet is in view. There the lamp would soon go out by itself. */
async function openDarkRoom(page: Page, path = "/") {
  await page.goto(path)
  await expect(lightOff(page)).toBeEnabled()
  await lightOff(page).dispatchEvent("click")
  await scrollTo(lightOn(page))
}

for (const path of ["/", "/collections/islamic"]) {
  test(`a piece on ${path} shines when a visitor switches the light off`, async ({ page }) => {
    await openDarkRoom(page, path)
    const sheet = roomOf(page).getByRole("img", { name: /Kaaba/ })
    await expect(page.getByRole("status").filter({ hasText: words })).toBeAttached()
    await expectGlow(page, sheet).toBeGreaterThan(4)
    await coloursAreStill(page)
    expect(await problems(new AxeBuilder({ page }).include("[aria-labelledby=glow]"))).toEqual([])

    await lightOn(page).click()
    await expect(page.getByRole("status").filter({ hasText: words })).not.toBeAttached()
    await expectGlow(page, sheet).toBeLessThan(2)
  })
}

test("the lamp goes out by itself once, when the sheet is in view", async ({ page }) => {
  await page.goto("/")
  await scrollTo(lightOff(page))
  await lightOn(page).click()
  // Now it stays on. 1.5 seconds were enough before.
  await page.waitForTimeout(2500)
  await expect(lightOff(page)).toBeVisible()
})

test("a visitor who has pressed the switch decides alone about the light", async ({ page }) => {
  await openDarkRoom(page)
  await lightOn(page).click()
  await page.waitForTimeout(2500)
  await expect(lightOff(page)).toBeVisible()
})

test("the moving glow only loads when the sheet is near", async ({ page }) => {
  const reliefs: string[] = []
  page.on("request", (request) => {
    if (/\/relief\.[^/]+\.webp/.test(request.url())) reliefs.push(request.url())
  })
  await page.goto("/", { waitUntil: "networkidle" })
  expect(reliefs).toEqual([])
})

test("the piece also shines when the browser takes the graphics away", async ({ page }) => {
  await openDarkRoom(page)
  const sheet = roomOf(page).getByRole("img", { name: /Kaaba/ })
  await expectGlow(page, sheet).toBeGreaterThan(4)
  await roomOf(page)
    .locator("canvas")
    .evaluate((canvas: HTMLCanvasElement) =>
      canvas.getContext("webgl")?.getExtension("WEBGL_lose_context")?.loseContext(),
    )
  await expectGlow(page, sheet).toBeGreaterThan(4)
})

test.describe("less motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } })

  test("the lamp waits for the visitor, and the glow stands still", async ({ page }) => {
    await page.goto("/")
    await scrollTo(lightOff(page))
    await page.waitForTimeout(2500)
    await lightOff(page).click()
    const sheet = roomOf(page).getByRole("img", { name: /Kaaba/ })
    await expectGlow(page, sheet).toBeGreaterThan(4)
    const pictures = [await sheet.screenshot(), await sheet.screenshot()]
    expect(pictures[0]?.equals(pictures[1] ?? Buffer.of())).toBe(true)
  })
})
