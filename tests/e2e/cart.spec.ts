import type { Page } from "@playwright/test"

import { cartDrawer, expect, test } from "./fixtures"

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
  await expect(cartDrawer(page)).toContainText("30 × 40 cm, aged papyrus")
  await expect(summary(page)).toContainText("Subtotal$129.98")
  await expect(summary(page)).toContainText("Total$144.98")

  // A refresh shows the same cart on a page of its own.
  await page.reload()
  await expect(cartDrawer(page)).toBeHidden()
  await expect(page.getByRole("heading", { level: 1, name: "Your cart" })).toBeVisible()
  await expect(cartLink(page)).toHaveAccessibleName("Cart, 2 pieces")
  await expect(summary(page)).toContainText("Total$144.98")

  await page.getByRole("button", { name: "One less" }).click()
  await expect(summary(page)).toContainText("Total$79.99")

  await page.getByRole("button", { name: /^Remove Ankh/ }).click()
  await expect(page.getByText("Your cart is empty.")).toBeVisible()
  await expect(cartLink(page)).toHaveAccessibleName("Cart, 0 pieces")
})

test("the cart opens over the page, and the page stays as it was", async ({ page }) => {
  const piece = "/product/the-zodiac?size=40x60"
  await page.goto(piece)
  await page.getByRole("button", { name: "Add to cart" }).click()
  await expect(cartDrawer(page)).toBeVisible()
  await expect(page).toHaveURL("/cart")
  await expect(page.locator("input[name=size]:checked")).toHaveValue("40x60")

  await page.goBack()
  await expect(cartDrawer(page)).toBeHidden()
  await expect(page).toHaveURL(piece)

  await cartLink(page).click()
  await cartDrawer(page).getByRole("button", { name: "Close" }).click()
  await expect(cartDrawer(page)).toBeHidden()
  await expect(page).toHaveURL(piece)
  await expect(page.getByRole("radio", { name: /40 × 60 cm/ })).toBeChecked()
})

test("every link in the open cart leads somewhere", async ({ page }) => {
  await page.goto("/product/the-zodiac?size=40x60")
  await page.getByRole("button", { name: "Add to cart" }).click()
  await cartDrawer(page).getByRole("link", { name: "The Zodiac" }).click()
  await expect(cartDrawer(page)).toBeHidden()
  await expect(page).toHaveURL("/product/the-zodiac")

  await cartLink(page).click()
  await cartDrawer(page).getByRole("link", { name: "Continue to order" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Send your order" })).toBeVisible()
  await expect(cartDrawer(page)).toBeHidden()

  await page.goBack()
  await expect(cartDrawer(page)).toBeVisible()
})

test("the shop says so when a piece reaches its largest quantity", async ({ page }) => {
  await page.goto("/product/ankh-key-of-life")
  for (let quantity = 1; quantity < 10; quantity++) {
    await page.getByRole("button", { name: "One more" }).click()
  }
  await expect(page.getByRole("button", { name: "One more" })).toBeDisabled()

  const addToCart = page.getByRole("button", { name: "Add to cart" })
  await addToCart.click()
  await cartDrawer(page).getByRole("button", { name: "Close" }).click()
  await addToCart.click()
  await expect(page.getByText("Your cart holds up to 10 of the same piece")).toBeVisible()
  await expect(cartLink(page)).toHaveAccessibleName("Cart, 10 pieces")

  await page.getByRole("button", { name: "View cart" }).click()
  await expect(cartDrawer(page)).toBeVisible()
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

test("the words stay in place while the papyrus opens, and it closes together with the dark page", async ({
  page,
}) => {
  await page.goto("/product/the-zodiac")
  await page.addStyleTag({ content: "* { animation-play-state: paused !important }" })
  await page.getByRole("button", { name: "Add to cart" }).click()
  const title = cartDrawer(page).getByRole("heading", { name: "Your cart" })
  await expect(title).toBeAttached()

  const placesAfter = (milliseconds: number) =>
    cartDrawer(page).evaluate((drawer, time) => {
      for (const animation of drawer.getAnimations({ subtree: true })) animation.currentTime = time
      const leftOf = (element: Element | null) => Math.round(element?.getBoundingClientRect().left ?? 0)
      return { drawer: leftOf(drawer), title: leftOf(drawer.querySelector("h2")) }
    }, milliseconds)

  const early = await placesAfter(200)
  const late = await placesAfter(890)
  expect(early.drawer).toBeGreaterThan(late.drawer + 50)
  expect(early.title).toBe(late.title)

  await page.keyboard.press("Escape")
  await expect(page.locator(".fixed[data-state=closed]")).toHaveCount(2)
})

test("a piece added right after closing the cart opens it again", async ({ page }) => {
  await page.goto("/product/the-zodiac")
  const addToCart = page.getByRole("button", { name: "Add to cart" })
  await addToCart.click()
  await expect(cartDrawer(page)).toContainText("The Zodiac")

  // The dark page is gone long before the papyrus has rolled up.
  await page.addStyleTag({
    content: `
      [data-state=closed] { animation-duration: 0.1s !important }
      [role=dialog][data-state=closed] { animation-duration: 1.5s !important }
    `,
  })
  await cartDrawer(page).getByRole("button", { name: "Close" }).click()
  await addToCart.click()
  await expect(cartDrawer(page)).toHaveAttribute("data-state", "open")
  await expect(cartDrawer(page).getByRole("group", { name: "Quantity" })).toContainText("2")
})

test("the papyrus is open at once for visitors who asked for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await addAnkh(page)
  await expect(cartDrawer(page)).toBeVisible()
  expect(await cartDrawer(page).evaluate((drawer) => drawer.getAnimations({ subtree: true }).length)).toBe(0)
  await page.keyboard.press("Escape")
  await expect(cartDrawer(page)).toBeHidden()
})

const orderText =
  /1\. Ankh \(Key of Life\)\n {3}30 × 40 cm, aged papyrus\n {3}Quantity 2: \$129\.98[^]+Total: \$144\.98$/

test("the order can be sent as a message", async ({ page }) => {
  // Not every browser lets a test read the real clipboard.
  await page.addInitScript(() => {
    const writeText = async (text: string) => sessionStorage.setItem("copied", text)
    Object.defineProperty(navigator, "clipboard", { value: { writeText } })
  })
  await addAnkh(page)
  await page.getByRole("link", { name: "Continue to order" }).click()

  const order = page.getByRole("region", { name: "Your order" })
  await expect(order).toContainText("30 × 40 cm, aged papyrusQuantity 2$129.98")
  await expect(order).toContainText("Total$144.98")

  await page.getByRole("button", { name: "Copy order" }).click()
  await expect(page.getByText("Your order is copied")).toBeVisible()
  expect(await page.evaluate(() => sessionStorage.getItem("copied"))).toMatch(orderText)
  await expect(page.getByRole("link", { name: "Open Instagram" })).toHaveAttribute(
    "href",
    /instagram\.com\/rysha0824/,
  )
})

test("a browser that does not allow copying shows the message, already selected", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: undefined }))
  await addAnkh(page)
  await page.getByRole("link", { name: "Continue to order" }).click()
  await page.getByRole("button", { name: "Copy order" }).click()

  const message = page.getByRole("textbox", { name: "Your order" })
  await expect(message).toBeFocused()
  await expect(message).toHaveValue(orderText)
  const selected = await message.evaluate(
    (field: HTMLTextAreaElement) => field.selectionEnd - field.selectionStart,
  )
  expect(selected).toBe((await message.inputValue()).length)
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
