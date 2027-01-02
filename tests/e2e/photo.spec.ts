import AxeBuilder from "@axe-core/playwright"
import type { Page } from "@playwright/test"

import { expect, test } from "./fixtures"

const piece = "/product/pharaonic-cartouche-lotus"
const viewerOf = (page: Page) => page.getByRole("dialog", { name: /^(Photo|صورة): / })
const photoIn = (page: Page) => viewerOf(page).getByRole("img")
const linkOn = (page: Page) => page.getByRole("link", { name: /(Look closer|شاهد عن قرب)$/ })
/** How much the photo is enlarged, and where its middle is. */
const size = (scale: number, place = ".*") => new RegExp(`^matrix\\(${scale}, 0, 0, ${scale}, ${place}\\)$`)

/** Before the page is ready, the link opens the file itself. */
async function openViewer(page: Page, path = piece) {
  await expect(async () => {
    await page.goto(path)
    await linkOn(page).click()
    await expect(viewerOf(page)).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(photoIn(page)).toHaveCSS("transform", size(1, "0, 0"))
}

for (const [language, path, enlarge, showWhole, close] of [
  ["English", piece, "Enlarge", "Show the whole photo", "Close"],
  ["Arabic", `/ar${piece}`, "كبّر الصورة", "اعرض الصورة كاملة", "إغلاق"],
] as const) {
  test(`a visitor looks at a photo up close, in ${language}`, async ({ page }) => {
    await openViewer(page, path)
    const viewer = viewerOf(page)
    const photo = photoIn(page)

    await photo.click()
    await expect(photo).toHaveCSS("transform", size(2.5))
    // Sooner, this would be the second half of a double click.
    await page.waitForTimeout(400)
    await photo.click()
    await expect(photo).toHaveCSS("transform", size(1, "0, 0"))
    await viewer.getByRole("button", { name: enlarge }).click()
    await expect(photo).toHaveCSS("transform", size(2.5, "0, 0"))

    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([])

    await viewer.getByRole("button", { name: showWhole }).click()
    await expect(photo).toHaveCSS("transform", size(1, "0, 0"))
    await viewer.getByRole("button", { name: close }).click()
    await expect(viewer).toBeHidden()
    await expect(linkOn(page)).toBeFocused()
    await expect(page).toHaveURL(path)
  })
}

test.describe("on a computer", () => {
  test.skip(({ isMobile }) => isMobile, "Phones have no mouse and no keyboard")
  test.use({ viewport: { width: 1280, height: 720 } })

  test("the mouse enlarges and moves a photo, but not off the screen", async ({ page }) => {
    await openViewer(page)
    const photo = photoIn(page)

    await page.mouse.move(640, 360)
    await page.mouse.wheel(0, -300)
    await expect(photo).toHaveCSS("transform", size(2, "0, 0"))
    await page.mouse.down()
    await page.mouse.move(700, 330)
    await page.mouse.move(740, 310)
    // A mouse that stops before it lets go does not throw the photo.
    await page.waitForTimeout(100)
    await page.mouse.up()
    await expect(photo).toHaveCSS("transform", size(2, "80, -50"))
    await page.mouse.move(740, 100)
    await page.mouse.down()
    await page.mouse.move(740, 700, { steps: 3 })
    await page.mouse.up()
    await expect(photo).toHaveCSS("transform", size(2, "80, 360"))
    await page.setViewportSize({ width: 1280, height: 600 })
    await expect(photo).toHaveCSS("transform", size(2, "0, 300"))

    await page.mouse.move(640, 300)
    await page.mouse.wheel(0, 900)
    await expect(photo).toHaveCSS("transform", size(1, "0, 0"))
    await page.mouse.click(100, 360)
    await expect(viewerOf(page)).toBeHidden()
  })

  test("a double click only opens the photo, and only a finger can pull it away", async ({ page }) => {
    // Without the movement of the opening, only the time tells that the second click still belongs to the first.
    await page.emulateMedia({ reducedMotion: "reduce" })
    await openViewer(page)
    await page.keyboard.press("Escape")
    await linkOn(page).dblclick()
    await expect(photoIn(page)).toHaveCSS("transform", size(1, "0, 0"))

    await page.mouse.move(640, 200)
    await page.mouse.down()
    await page.mouse.move(640, 500, { steps: 3 })
    await page.mouse.up()
    await expect(viewerOf(page)).toBeVisible()
  })

  test("the keyboard does it too, and the page behind stays where it is", async ({ page }) => {
    await openViewer(page)
    await page.keyboard.press("Escape")
    await expect(viewerOf(page)).toBeHidden()
    await expect(linkOn(page)).toBeFocused()

    await page.keyboard.press("Enter")
    const photo = photoIn(page)
    await expect(photo).toHaveCSS("transform", size(1, "0, 0"))
    await page.keyboard.press("+")
    await expect(photo).toHaveCSS("transform", size(1.5, "0, 0"))
    const scrolled = await page.evaluate(() => scrollY)
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("PageDown")
    await expect(photo).toHaveCSS("transform", size(1.5, "0, -80"))
    expect(await page.evaluate(() => scrollY)).toBe(scrolled)
    await page.keyboard.press("-")
    await expect(photo).toHaveCSS("transform", size(1, "0, 0"))
  })

  test("nothing glides for visitors who want less movement", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await openViewer(page)
    await page.keyboard.press("+")
    await expect(photoIn(page)).toHaveCSS("transform", size(1.5, "0, 0"))
    await expect(photoIn(page)).toHaveCSS("transition-duration", "0s")
  })
})

test("fingers pinch, tap twice and pull the photo away", async ({ page, browserName, isMobile }) => {
  test.skip(!isMobile || browserName !== "chromium", "Only Chromium lets a test use two fingers")
  await openViewer(page)
  const photo = photoIn(page)
  const browser = await page.context().newCDPSession(page)
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", ...points: [x: number, y: number][]) =>
    browser.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: points.map(([x, y], id) => ({ x, y, id })),
    })

  await touch("touchStart", [180, 420], [220, 420])
  await touch("touchMove", [150, 420], [250, 420])
  await touch("touchEnd")
  // The place under the two fingers stays there, also after they let go.
  await page.waitForTimeout(600)
  await expect(photo).toHaveCSS("transform", size(2.5, "9, -\\S+"))
  await photo.tap()
  await expect(photo).toHaveCSS("transform", size(1, "0, 0"))

  // The first tap enlarges the photo already. The second must not undo that.
  await page.waitForTimeout(400)
  await page.touchscreen.tap(200, 420)
  await page.touchscreen.tap(200, 420)
  await expect(photo).toHaveCSS("transform", size(2.5))
  await page.waitForTimeout(400)
  await photo.tap()
  await expect(photo).toHaveCSS("transform", size(1, "0, 0"))

  await touch("touchStart", [200, 420])
  await touch("touchMove", [200, 470])
  await touch("touchEnd")
  await expect(photo).toHaveCSS("transform", size(1, "0, 0"))
  await touch("touchStart", [200, 420])
  await touch("touchMove", [200, 480])
  await touch("touchMove", [200, 560])
  await touch("touchEnd")
  await expect(viewerOf(page)).toBeHidden()
})

test("a tap beside the photo closes it, and presses nothing on the page behind it", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "Only a finger sends its click later")
  await openViewer(page)
  // The path to the collection is behind this place.
  await page.touchscreen.tap(100, 130)
  await expect(viewerOf(page)).toBeHidden()
  await page.waitForTimeout(500)
  await expect(page).toHaveURL(piece)
  await expect(linkOn(page)).toBeFocused()
})

test("on a page that is enlarged already, the photo opens as a file", async ({
  page,
  browserName,
  isMobile,
}) => {
  test.skip(!isMobile || browserName !== "chromium", "Only Chromium lets a test enlarge the page")
  await openViewer(page)
  await page.keyboard.press("Escape")
  await expect(viewerOf(page)).toBeHidden()
  const browser = await page.context().newCDPSession(page)
  await browser.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 })
  await linkOn(page).tap()
  await expect(page).toHaveURL(/\.jpg$/)
})

test("the photo is only a link when there is a photo, and it leads to the file", async ({
  page,
  request,
}) => {
  await page.goto(piece)
  const file = await linkOn(page).getAttribute("href")
  const response = await request.get(file ?? "")
  expect(response.headers()["content-type"]).toBe("image/jpeg")

  await page.goto("/product/ankh-key-of-life")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await expect(linkOn(page)).toHaveCount(0)
})

test("the further photos of a piece open too, each with its own words", async ({ page }) => {
  await page.goto("/product/arch-of-the-99-names")
  const more = page.getByRole("list", { name: "More photos" })
  await expect(more.getByRole("listitem")).toHaveCount(3)
  const photo = more.getByRole("link").first()
  const name = await photo.getByRole("img").getAttribute("alt")
  await expect(async () => {
    await photo.click()
    await expect(viewerOf(page)).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(photoIn(page)).toHaveAttribute("alt", name ?? "")
  await page.keyboard.press("Escape")
  await expect(photo).toBeFocused()
})

test("a film only loads and plays when a visitor asks for it", async ({ page }) => {
  const films: string[] = []
  page.on("request", (request) => {
    if (request.url().endsWith(".mp4")) films.push(request.url())
  })
  await page.goto("/product/arch-of-the-99-names", { waitUntil: "networkidle" })
  const film = page.locator("video")
  await film.scrollIntoViewIfNeeded()
  expect(films).toEqual([])
  expect(await film.evaluate((video: HTMLVideoElement) => video.paused)).toBe(true)

  await page.getByRole("button", { name: /^Play/ }).click()
  await expect.poll(() => film.evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0)
  expect(films.length).toBeGreaterThan(0)
  await page.getByRole("button", { name: /^Stop/ }).click()
  expect(await film.evaluate((video: HTMLVideoElement) => video.paused)).toBe(true)
})
