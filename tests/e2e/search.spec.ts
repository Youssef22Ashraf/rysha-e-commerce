import type { Locator, Page } from "@playwright/test"

import { cartDrawer, expect, test } from "./fixtures"

const pieces = (page: Page) => page.getByRole("article")
const field = (page: Page) => page.getByRole("searchbox", { name: "Search in English or Arabic" })

/** Both happen in the same moment, so the search cannot start in between, however slow the computer is. */
async function typeAndClick(page: Page, words: string, link: Locator) {
  await expect(page.locator("[inert]"), "The page is ready").toHaveCount(0)
  await field(page).selectText()
  await link.evaluate((link: HTMLElement, words) => {
    document.execCommand("insertText", false, words)
    link.click()
  }, words)
}

test("words in both languages find a piece while the visitor is typing", async ({ page }) => {
  await page.goto("/shop")
  await field(page).pressSequentially("eye of ho", { delay: 50 })
  await expect(pieces(page)).toHaveText([/Eye of Horus/])
  await expect(page.getByRole("status")).toHaveText("1 piece")
  await expect(page).toHaveURL("/shop?q=eye+of+ho")
  await expect(page).toHaveTitle("Search: eye of ho | Rysha")

  // Several searches are one step in the history, also when the field was empty in between.
  const steps = await page.evaluate(() => window.history.length)
  await field(page).fill("")
  await expect(page).toHaveURL("/shop")
  await field(page).fill("عين حورس")
  await expect(pieces(page)).toHaveText([/Eye of Horus/])
  expect(await page.evaluate(() => window.history.length)).toBe(steps)

  await page.goBack()
  await expect(page).toHaveURL("/shop")
  await expect(field(page)).toHaveValue("")
  await expect(pieces(page)).toHaveCount(14)
})

test("a search goes together with the filters, the order and the other language", async ({ page }) => {
  await page.goto("/shop?collection=pharaonic")
  await field(page).fill("symbol")
  await expect(page).toHaveURL("/shop?q=symbol&collection=pharaonic")
  await page.getByRole("combobox", { name: "Sort by" }).selectOption("Price, low to high")
  await expect(page).toHaveURL("/shop?q=symbol&collection=pharaonic&sort=price-low")
  await expect(pieces(page).first()).toContainText("Ankh (Key of Life)")

  await page.getByRole("link", { name: "العربية" }).click()
  await expect(page).toHaveURL("/ar/shop?q=symbol&collection=pharaonic&sort=price-low")
  await expect(page.getByRole("searchbox")).toHaveValue("symbol")
  await expect(pieces(page)).toHaveCount(3)
  await expect(pieces(page).first()).toContainText("مفتاح الحياة (عنخ)")

  await page.getByRole("button", { name: "اعرض كل القطع" }).click()
  await expect(page).toHaveURL("/ar/shop?sort=price-low")
  await expect(page.getByRole("searchbox")).toHaveValue("")
  await expect(pieces(page)).toHaveCount(14)
})

test("the search is honest about what it did not find", async ({ page }) => {
  await page.goto("/shop?q=horus+necklace")
  await expect(page.getByRole("status")).toContainText("No piece has all of these words.")
  await expect(pieces(page)).toHaveText([/Eye of Horus/])

  await field(page).fill("necklace")
  await expect(page.getByText("No piece matches your search.")).toBeVisible()
  await expect(pieces(page)).toHaveCount(0)
  await page.getByRole("main").getByRole("link", { name: "Custom work" }).click()
  await expect(page).toHaveURL("/custom")
})

test("clearing the filters that hide what was found keeps the search", async ({ page }) => {
  await page.goto("/shop?q=shahada&collection=pharaonic&sort=price-low")
  await expect(page.getByText("No piece fits all of these choices.")).toBeVisible()
  await page.getByRole("link", { name: "Clear filters" }).click()
  await expect(page).toHaveURL("/shop?q=shahada&sort=price-low")
  await expect(pieces(page)).toHaveText([/The Shahada/])
})

test("every page leads to the search", async ({ page, isMobile }) => {
  await page.goto("/ar/about")
  if (isMobile) {
    await page.getByRole("button", { name: "افتح القائمة" }).click()
    const menu = page.getByRole("dialog", { name: "القائمة" })
    await menu.getByRole("searchbox").fill("kaaba")
    await menu.getByRole("button", { name: "بحث" }).click()
    await expect(menu).toBeHidden()
    await expect(page).toHaveURL("/ar/shop?q=kaaba")
  } else {
    await page.getByRole("banner").getByRole("link", { name: "بحث" }).click()
    await expect(page.getByRole("searchbox")).toBeFocused()
    await expect(page).toHaveURL("/ar/shop")
    // The header stays at the top of the window, and the field must not be under it.
    const header = await page.getByRole("banner").boundingBox()
    const search = await page.getByRole("searchbox").boundingBox()
    expect(search?.y).toBeGreaterThan(header?.height ?? Infinity)
    await page.keyboard.type("kaaba")
  }
  await expect(pieces(page)).toHaveText([/الشهادتان/])
})

test("a search from the menu is not undone when the shop was opened from the menu too", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "Wide windows have no menu")

  await page.goto("/")
  const menu = page.getByRole("dialog", { name: "Menu" })
  await page.getByRole("button", { name: "Open menu" }).click()
  await menu.getByRole("link", { name: "Shop" }).click()
  await expect(page).toHaveURL("/shop")
  await expect(menu).toBeHidden()

  await page.getByRole("button", { name: "Open menu" }).click()
  await menu.getByRole("searchbox").fill("zodiac")
  await menu.getByRole("searchbox").press("Enter")
  await expect(pieces(page)).toHaveCount(1)
  await page.waitForTimeout(700)
  await expect(page).toHaveURL("/shop?q=zodiac")
  await expect(field(page)).toHaveValue("zodiac")
})

test("a link that is followed right after typing wins", async ({ page }) => {
  await page.goto("/shop")
  await typeAndClick(page, "eye", page.getByRole("banner").getByRole("link", { name: /^Cart/ }))
  const cart = cartDrawer(page)
  await expect(cart).toBeVisible()
  await page.waitForTimeout(700)
  await expect(page).toHaveURL("/cart")
  await cart.getByRole("button", { name: "Close" }).click()
  await expect(page).toHaveURL("/shop?q=eye")

  await expect(pieces(page)).toHaveText([/Eye of Horus/])
  await typeAndClick(page, "lotus", pieces(page).getByRole("link"))
  await expect(page).toHaveURL("/product/eye-of-horus")
  await page.waitForTimeout(700)
  await expect(page).toHaveURL("/product/eye-of-horus")

  // The shop stays open here, so the field must say what the page shows.
  await page.goto("/shop?q=quran&collection=pharaonic")
  await typeAndClick(page, "quran zodiac", page.getByRole("link", { name: "Clear filters" }))
  await expect(page).toHaveURL("/shop?q=quran")
  await expect(field(page)).toHaveValue("quran")
})

test("Back wins right after typing", async ({ page }) => {
  await page.goto("/shop")
  await page.getByRole("combobox", { name: "Sort by" }).selectOption("Price, low to high")
  await expect(page).toHaveURL("/shop?sort=price-low")
  await expect(pieces(page).first()).toContainText("Ankh (Key of Life)")
  await field(page).fill("eye")
  await page.goBack()
  await page.waitForTimeout(700)
  await expect(page).toHaveURL("/shop")
  await expect(field(page)).toHaveValue("")
})

test("the other language gets the words that were just typed", async ({ page }) => {
  await page.goto("/shop?sort=price-low")
  await typeAndClick(page, "eye", page.getByRole("link", { name: "العربية" }))
  await expect(page).toHaveURL("/ar/shop?sort=price-low&q=eye")
  await expect(pieces(page)).toHaveText([/عين حورس/])
})

test("a search that is still on its way goes on after a look at the cart", async ({ page }) => {
  await page.goto("/shop")
  await page.route("**/shop?*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500))
    await route.continue()
  })
  const search = page.waitForRequest(/\/shop\?q=eye&/)
  await field(page).fill("eye")
  await search
  await page.getByRole("banner").getByRole("link", { name: /^Cart/ }).click()
  const cart = cartDrawer(page)
  await cart.getByRole("button", { name: "Close" }).click()
  await expect(cart).toBeHidden()
  await expect(field(page)).toHaveValue("eye")
  await expect(page).toHaveURL("/shop?q=eye")
  await expect(pieces(page)).toHaveText([/Eye of Horus/])
})

test("Back returns to the same place in the list after a look at the search field", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Phones have the search field in the menu")

  await page.goto("/about")
  await page.getByRole("banner").getByRole("link", { name: "Search" }).click()
  await expect(field(page)).toBeFocused()
  await page.mouse.wheel(0, 500)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(400)
  const piece = pieces(page).nth(3).getByRole("link")
  await piece.scrollIntoViewIfNeeded()
  const place = await page.evaluate(() => window.scrollY)
  await piece.click()
  await expect(page).toHaveURL(/\/product\//)
  await page.goBack()
  await expect(page).toHaveURL("/shop")
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(place)
})

test("the magnifier keeps the choices of someone who is in the shop", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones have the search field in the menu")

  // Before the scripts have loaded, the magnifier is a normal link.
  await expect(async () => {
    await page.goto("/shop?collection=islamic")
    await page.getByRole("banner").getByRole("link", { name: "Search" }).click()
    await expect(field(page)).toBeFocused({ timeout: 1000 })
    await page.keyboard.type("verse")
    await expect(page).toHaveURL("/shop?q=verse&collection=islamic", { timeout: 2000 })
  }).toPass()
})

test("no letter gets lost when the shop answers slowly", async ({ page }) => {
  await page.goto("/shop")
  await page.route("**/shop?*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 700))
    await route.continue()
  })
  const firstSearch = page.waitForRequest(/\/shop\?q=quran&/)
  await field(page).pressSequentially("quran ")
  await firstSearch
  await field(page).pressSequentially("verse", { delay: 200 })
  await expect(field(page)).toHaveValue("quran verse")
  await expect(page).toHaveURL("/shop?q=quran+verse")
  await expect(field(page)).toHaveValue("quran verse")
  await expect(pieces(page)).toHaveCount(6)
})

test("words that were typed before the page was ready are kept", async ({ page }) => {
  await page.route("**/_next/static/**/*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    await route.continue()
  })
  await page.goto("/shop", { waitUntil: "commit" })
  await field(page).fill("zodiac")
  await expect(page).toHaveURL("/shop?q=zodiac")
  await expect(field(page)).toHaveValue("zodiac")
  await expect(pieces(page)).toHaveText([/The Zodiac/])
})

test.describe("without scripts", () => {
  test.use({ javaScriptEnabled: false })

  test("the search still works", async ({ page }) => {
    await page.goto("/ar/shop")
    await page.getByRole("searchbox").fill("خريطة")
    await page.getByRole("searchbox").press("Enter")
    await expect(page).toHaveURL(`/ar/shop?q=${encodeURIComponent("خريطة")}`)
    await expect(pieces(page)).toHaveText([/خريطة مصر/])
  })
})
