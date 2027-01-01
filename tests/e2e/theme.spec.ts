import type { Page } from "@playwright/test"

import { expect, test } from "./fixtures"

const LIGHT = "rgb(238, 242, 228)"
const DARK = "rgb(28, 17, 14)"

const expectColour = (page: Page, colour: string) =>
  expect(page.locator("body")).toHaveCSS("background-color", colour)

/** On a phone the button is in the menu. */
async function chooseTheme(page: Page, name: string) {
  const button = page.getByRole("button", { name, exact: true })
  const menu = page.getByRole("button", { name: /Open menu|افتح القائمة/ })
  if (!(await menu.isVisible())) return button.click()
  await menu.click()
  await button.click()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
}

test("the shop has the theme of the device, and follows when it changes", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await page.goto("/shop")
  await expectColour(page, DARK)
  await page.emulateMedia({ colorScheme: "light" })
  await expectColour(page, LIGHT)
})

test("the theme that a visitor chooses stays, on every page and in both languages", async ({ page }) => {
  await page.goto("/faq")
  await expectColour(page, LIGHT)
  await chooseTheme(page, "Dark colours")
  await expectColour(page, DARK)

  await page.reload()
  await expectColour(page, DARK)
  await page.getByRole("link", { name: "العربية" }).click()
  await expect(page).toHaveURL("/ar/faq")
  await expectColour(page, DARK)

  await chooseTheme(page, "ألوان فاتحة")
  await expectColour(page, LIGHT)
  await page.goBack()
  await expect(page).toHaveURL("/faq")
  await expectColour(page, LIGHT)
})

test("after going back to the theme of the device, the shop follows the device again", async ({ page }) => {
  await page.goto("/")
  await chooseTheme(page, "Dark colours")
  await chooseTheme(page, "Light colours")
  await expectColour(page, LIGHT)
  await page.emulateMedia({ colorScheme: "dark" })
  await expectColour(page, DARK)
})

test("other open pages of the shop change too", async ({ page, context }) => {
  await page.goto("/about")
  const otherPage = await context.newPage()
  await otherPage.goto("/shop")
  await chooseTheme(page, "Dark colours")
  await expectColour(otherPage, DARK)
})

test("the page is never painted in the wrong theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" })
  // Without the scripts of React, only what is in the page itself can set the theme.
  await page.route("**/_next/static/**/*.js", (route) =>
    route.fulfill({ contentType: "text/javascript", body: "" }),
  )
  await page.goto("/shop", { waitUntil: "domcontentloaded" })
  await expectColour(page, DARK)
})

test("the theme changes in a browser that stores nothing", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get: () => {
        throw new DOMException("Not allowed", "SecurityError")
      },
    })
  })
  await page.goto("/contact")
  await chooseTheme(page, "Dark colours")
  await expectColour(page, DARK)
})

test("a sheet of papyrus keeps its colours at night", async ({ page }) => {
  await page.goto("/contact")
  const title = page.getByRole("heading", { level: 1 })
  const button = page.getByRole("main").getByRole("link", { name: "Message us on Instagram" })
  const colours = async () => [
    await title.evaluate((element) => getComputedStyle(element).color),
    await button.evaluate((element) => getComputedStyle(element).backgroundColor),
  ]
  const byDay = await colours()
  await page.emulateMedia({ colorScheme: "dark" })
  await expectColour(page, DARK)
  expect(await colours()).toEqual(byDay)
})
