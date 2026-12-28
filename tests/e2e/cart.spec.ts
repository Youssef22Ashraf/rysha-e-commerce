import type { Page } from "@playwright/test"

import { expect, test } from "./fixtures"

const cartLink = (page: Page) => page.getByRole("banner").getByRole("link", { name: /^Cart/ })
const summary = (page: Page) => page.getByRole("region", { name: "Order summary" })

async function addAnkh(page: Page) {
  await page.goto("/product/ankh-key-of-life")
  await page.getByText("30 × 40 cm").click()
  await page.getByText("Aged").click()
  await page.getByRole("button", { name: "One more" }).click()
  await page.getByRole("button", { name: "Add to cart" }).click()
}

test("a customer can fill the cart, change it and come back later", async ({ page }) => {
  await addAnkh(page)
  await expect(page.getByText("Added to your cart")).toBeVisible()
  await expect(cartLink(page)).toHaveAccessibleName("Cart, 2 pieces")

  await page.reload()
  await expect(cartLink(page)).toHaveAccessibleName("Cart, 2 pieces")

  await cartLink(page).click()
  await expect(page.getByText("30 × 40 cm, aged papyrus")).toBeVisible()
  await expect(summary(page)).toContainText("Subtotal$129.98")
  await expect(summary(page)).toContainText("Total$144.98")

  await page.getByRole("button", { name: "One less" }).click()
  await expect(summary(page)).toContainText("Total$79.99")

  await page.getByRole("button", { name: /^Remove Ankh/ }).click()
  await expect(page.getByText("Your cart is empty.")).toBeVisible()
  await expect(cartLink(page)).toHaveAccessibleName("Cart, 0 pieces")
})

test("the message after adding a piece opens the cart", async ({ page }) => {
  await addAnkh(page)
  await page.getByRole("button", { name: "View cart" }).click()
  await expect(page).toHaveURL("/cart")
})

test("the shop says so when a piece reaches its largest quantity", async ({ page }) => {
  await page.goto("/product/ankh-key-of-life")
  for (let quantity = 1; quantity < 10; quantity++) {
    await page.getByRole("button", { name: "One more" }).click()
  }
  await expect(page.getByRole("button", { name: "One more" })).toBeDisabled()

  const addToCart = page.getByRole("button", { name: "Add to cart" })
  await addToCart.click()
  await expect(page.getByText("Added to your cart")).toBeVisible()
  await addToCart.click()
  await expect(page.getByText("Your cart holds up to 10 of the same piece")).toBeVisible()
  await expect(cartLink(page)).toHaveAccessibleName("Cart, 10 pieces")
})

test("tapping before the page is ready never orders something else", async ({ page }) => {
  await page.route("**/_next/static/**/*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    await route.continue()
  })
  await page.goto("/product/the-zodiac", { waitUntil: "commit" })
  await page.getByText("40 × 60 cm").click({ force: true })

  await page.getByRole("button", { name: "Add to cart" }).click()
  const size = await page.locator("input[name=size]:checked").inputValue()
  const saved = await page.evaluate(() => localStorage.getItem("rysha.cart.v1"))
  expect(JSON.parse(saved ?? "[]")).toMatchObject([{ size }])
})

test("the order can be sent as a message", async ({ page }) => {
  await addAnkh(page)
  await cartLink(page).click()
  await page.getByRole("link", { name: "Continue to order" }).click()

  const order = page.getByRole("textbox", { name: "Your order" })
  await expect(order).toHaveValue(
    /1\. Ankh \(Key of Life\)\n {3}30 × 40 cm, aged papyrus\n {3}Quantity 2: \$129\.98/,
  )
  await expect(order).toHaveValue(/Total: \$144\.98$/)
  await expect(page.getByRole("link", { name: "Open Instagram" })).toHaveAttribute(
    "href",
    /instagram\.com\/rysha0824/,
  )
})

test("two open tabs show the same cart", async ({ page, context }) => {
  const other = await context.newPage()
  await other.goto("/cart")
  await expect(other.getByText("Your cart is empty.")).toBeVisible()

  // Browsers slow down tabs in the background.
  await page.bringToFront()
  await addAnkh(page)
  await expect(other.getByText("30 × 40 cm, aged papyrus")).toBeVisible()
})

test("an edited or outdated cart never changes a price or breaks the page", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "rysha.cart.v1",
      JSON.stringify([
        { slug: "ankh-key-of-life", size: "20x30", papyrus: "natural", quantity: 1, price: 1 },
        { slug: "not-sold-any-more", size: "20x30", papyrus: "natural", quantity: 1 },
        "broken",
      ]),
    )
  })
  await page.goto("/cart")
  await expect(summary(page)).toContainText("Subtotal$44.99")
  await expect(page.getByText("no longer available")).toBeVisible()
  await page.getByRole("button", { name: "Remove it" }).click()
  await expect(page.getByText("no longer available")).toBeHidden()
})
