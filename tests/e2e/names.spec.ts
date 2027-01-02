import { cartDrawer, expect, test } from "./fixtures"

test("a name travels from the home page into the order", async ({ page }) => {
  await page.goto("/")
  await page.getByLabel("Write your name in English or Arabic").fill("Khadija")
  await expect(page.getByRole("status").filter({ hasText: "hieroglyphs" })).toHaveText(
    "Khadija in hieroglyphs: sieve, vulture, hand, reed, cobra, vulture",
  )

  await page.getByRole("link", { name: "Order on papyrus" }).click()
  await expect(page).toHaveURL("/product/pharaonic-cartouche-lotus?name=Khadija")
  await expect(page.getByLabel("Name in the cartouche")).toHaveValue("Khadija")

  // Another choice does not lose the name.
  await page.getByText("60 × 70 cm").click()
  await expect(page).toHaveURL("/product/pharaonic-cartouche-lotus?name=Khadija&size=60x70")

  await page.getByRole("button", { name: "Add to cart" }).click()
  await expect(cartDrawer(page)).toContainText("Name: Khadija")
  await expect(cartDrawer(page)).toContainText("Adding a name can change the price.")

  await page.getByRole("link", { name: "Continue to order" }).click()
  await expect(page.getByRole("region", { name: "Your order" })).toContainText("Name: Khadija")
})

test("the Enter key explains the signs, and the page can be shared", async ({ page }) => {
  await page.goto("/")
  const field = page.getByLabel("Write your name in English or Arabic")
  await field.fill("Sara")
  await field.press("Enter")
  await expect(page).toHaveURL("/name-in-hieroglyphs?name=Sara")
  await expect(page.getByRole("heading", { name: "Sara, sign by sign" })).toBeVisible()

  // The address follows every change, also back to the name it started with.
  await field.fill("Sar")
  await expect(page).toHaveURL("/name-in-hieroglyphs?name=Sar")
  await field.fill("Sara")
  await expect(page).toHaveURL("/name-in-hieroglyphs?name=Sara")

  await field.fill("يوسف")
  await expect(page.getByRole("listitem").filter({ hasText: "quail chick" }).first()).toContainText("و")
  await expect(page).toHaveURL(`/name-in-hieroglyphs?name=${encodeURIComponent("يوسف")}`)

  await page.reload()
  await expect(field).toHaveValue("يوسف")
  await expect(page.getByRole("heading", { name: "يوسف, sign by sign" })).toBeVisible()
})

test("a visitor who types and goes on at once arrives, also on a slow connection", async ({ page }) => {
  const isNextPage = (url: URL) => url.searchParams.has("_rsc")
  await page.route(isNextPage, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    await route.continue()
  })

  await page.goto("/name-in-hieroglyphs?name=Sara")
  await page.getByLabel("Write your name in English or Arabic").fill("Omar")
  await page.getByRole("link", { name: "Order this name on papyrus" }).click()
  await expect(page).toHaveURL("/product/pharaonic-cartouche-lotus?name=Omar")

  await page.getByLabel("Name in the cartouche").fill("Mona")
  await page.getByLabel("Name in the cartouche").press("Enter")
  await expect(cartDrawer(page)).toContainText("Name: Mona")
  await expect(page).toHaveURL("/cart")
  await page.unrouteAll({ behavior: "ignoreErrors" })
})

test("the page says which letters it cannot write", async ({ page }) => {
  await page.goto("/name-in-hieroglyphs")
  await page.getByLabel("Write your name in English or Arabic").fill("Анна 7")
  await expect(page.getByText("There is no sign for а, н, 7. Use English or Arabic letters.")).toBeVisible()
  await expect(page.getByRole("link", { name: "Order this name on papyrus" })).toBeHidden()
})

test("a piece can be ordered with and without a name", async ({ page }) => {
  await page.goto("/product/pharaonic-cartouche-lotus")
  const addToCart = page.getByRole("button", { name: "Add to cart" })
  await addToCart.click()
  await expect(cartDrawer(page).getByRole("listitem")).toHaveCount(1)
  await cartDrawer(page).getByRole("button", { name: "Close" }).click()

  await page.getByLabel("Name in the cartouche").fill("Sara")
  await addToCart.click()
  await expect(cartDrawer(page).getByRole("listitem")).toHaveCount(2)
  await expect(cartDrawer(page).getByRole("listitem").last()).toContainText("Name: Sara")
})
