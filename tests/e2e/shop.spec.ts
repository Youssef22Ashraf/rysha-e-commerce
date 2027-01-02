import type { Page } from "@playwright/test"

import { cartDrawer, expect, test } from "./fixtures"

const pieces = (page: Page) => page.getByRole("article")

test("choices narrow the pieces and stay in the address", async ({ page, isMobile }) => {
  await page.goto("/shop")
  await expect(pieces(page)).toHaveCount(14)

  if (isMobile) await page.getByRole("button", { name: "Filters" }).click()
  await page.getByRole("checkbox", { name: "Islamic art" }).check()
  await expect(page).toHaveURL("/shop?collection=islamic")
  await page.getByRole("checkbox", { name: "100 × 200 cm" }).check()
  if (isMobile) await page.getByRole("button", { name: "Show 1 piece" }).click()

  await expect(page).toHaveURL("/shop?collection=islamic&size=100x200")
  await expect(page.getByRole("status")).toHaveText("1 piece")
  // The card shows the price of the chosen size, not the lowest price of the piece.
  await expect(pieces(page)).toHaveText([/Arch of the 99 Names.*\$299\.99/])

  await page.reload()
  await expect(pieces(page)).toHaveCount(1)

  await page.goBack()
  await expect(page).toHaveURL("/shop?collection=islamic")
  await expect(pieces(page)).toHaveCount(8)

  await page.getByRole("button", { name: "Clear filters" }).click()
  await expect(page).toHaveURL("/shop")
  await expect(pieces(page)).toHaveCount(14)
})

test("a filter that looks chosen is always applied", async ({ page, isMobile }) => {
  test.skip(isMobile, "On a phone the filters open after the page is ready")

  await page.route("**/_next/static/**/*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    await route.continue()
  })
  await page.goto("/shop", { waitUntil: "commit" })
  const option = page.locator("label", { hasText: "Islamic art" })
  await option.click({ force: true })
  await expect(option.locator("input")).not.toBeChecked()

  // This click waits until the page is ready.
  await option.click()
  await expect(option.locator("input")).toBeChecked()
  await expect(pieces(page)).toHaveCount(8)
})

test("pieces can be sorted by price", async ({ page }) => {
  await page.goto("/shop")
  await page.getByRole("combobox", { name: "Sort by" }).selectOption("Price, low to high")
  await expect(page).toHaveURL("/shop?sort=price-low")
  await expect(pieces(page).first()).toContainText("Ankh (Key of Life)")
})

test("an option that would show nothing cannot be chosen", async ({ page, isMobile }) => {
  await page.goto("/shop?collection=islamic")
  if (isMobile) await page.getByRole("button", { name: "Filters (1)" }).click()
  await expect(page.getByRole("checkbox", { name: "Symbols" })).toBeDisabled()
  await expect(page.getByRole("checkbox", { name: "Quran verses" })).toBeEnabled()
})

test("a link without results offers a way back", async ({ page }) => {
  await page.goto("/shop?collection=islamic&price=under-50")
  await expect(page.getByText("No piece fits all of these choices.")).toBeVisible()
  await page.getByRole("link", { name: "Show all pieces" }).click()
  await expect(pieces(page)).toHaveCount(14)
})

test("the size chosen in the shop follows the piece into the cart", async ({ page }) => {
  await page.goto("/shop?size=70x100")
  await page.getByRole("link", { name: "The Zodiac" }).click()
  await expect(page).toHaveURL("/product/the-zodiac?size=70x100")
  await expect(page.getByRole("radio", { name: /70 × 100 cm/ })).toBeChecked()

  await page.getByRole("button", { name: "Add to cart" }).click()
  await expect(cartDrawer(page)).toContainText("70 × 100 cm, natural papyrus")
  await expect(page.getByRole("region", { name: "Order summary" })).toContainText("Subtotal$149.99")
})

test("the wall shows and changes the chosen size", async ({ page }) => {
  await page.goto("/product/the-zodiac?size=30x40")
  const wall = page.getByRole("region", { name: "How big is each size?" })
  await expect(wall.getByRole("button", { pressed: true })).toHaveAccessibleName("30 × 40 cm, $79.99")

  await wall.getByRole("button", { name: /70 × 100 cm/ }).click()
  await expect(wall.getByRole("button", { pressed: true })).toHaveAccessibleName("70 × 100 cm, $149.99")
  await expect(page.getByRole("radio", { name: /70 × 100 cm/ })).toBeChecked()
  await expect(page).toHaveURL("/product/the-zodiac?size=70x100")

  await wall.getByRole("link", { name: "Order this size" }).click()
  await expect(page.getByRole("button", { name: "Add to cart" })).toBeInViewport()
  await expect(page.getByRole("radio", { name: /70 × 100 cm/ })).toBeChecked()
})

test("a link to a piece keeps the size that was chosen", async ({ page }) => {
  await page.goto("/product/the-zodiac")
  await page.getByText("60 × 70 cm").click()
  await expect(page).toHaveURL("/product/the-zodiac?size=60x70")

  await page.reload()
  await expect(page.getByRole("radio", { name: /60 × 70 cm/ })).toBeChecked()

  await page.goto("/product/the-zodiac?size=1x1")
  await expect(page.getByRole("radio", { name: /20 × 30 cm/ })).toBeChecked()
})
