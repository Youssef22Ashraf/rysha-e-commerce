import { cartDrawer, expect, test } from "./fixtures"

test("the phone menu opens a page and closes itself", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Large screens show the menu in the header")

  await page.goto("/")
  await page.getByRole("button", { name: "Open menu" }).click()
  const menu = page.getByRole("dialog", { name: "Menu" })
  await menu.getByRole("link", { name: "Islamic art" }).click()

  await expect(page).toHaveURL("/collections/islamic")
  await expect(menu).toBeHidden()
})

test("a product can be chosen with the keyboard only", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones have no keyboard")

  await page.goto("/product/the-zodiac")
  const firstSize = page.getByRole("radio", { name: /20 × 30 cm/ })
  await expect(async () => {
    await firstSize.focus()
    await expect(firstSize).toBeFocused({ timeout: 100 })
  }).toPass()
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("radio", { name: /30 × 40 cm/ })).toBeChecked()

  const addToCart = page.getByRole("button", { name: "Add to cart" })
  await addToCart.focus()
  await page.keyboard.press("Enter")
  await expect(cartDrawer(page)).toBeVisible()
  await expect(cartDrawer(page).getByRole("button", { name: "Close" })).toBeFocused()

  await page.keyboard.press("Escape")
  await expect(cartDrawer(page)).toBeHidden()
  await expect(addToCart).toBeFocused()
})
