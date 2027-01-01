import { expect, problemOn } from "../fixtures"
import { expectGoodPage } from "../page-checks"
import { browserOf, ordersOn, people, test } from "./people"

const pages = [
  "/dashboard",
  "/dashboard?period=year&currency=USD",
  "/dashboard/orders",
  "/dashboard/orders?group=late",
  "/dashboard/orders/new",
  "/dashboard/work",
  "/dashboard/pieces",
  "/dashboard/pieces/new",
  "/dashboard/money",
  "/dashboard/people",
  "/dashboard/history",
  "/dashboard/account",
]

test.describe("for the owner", () => {
  test.use({ storageState: browserOf("owner") })

  for (const path of pages.flatMap((page) => [page, `/ar${page}`])) {
    test(`${path} is clear, accessible and fits a small phone`, async ({ page }) => {
      const response = await page.goto(path)
      expect(response?.status()).toBe(200)
      expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow")
      expect(response?.headers()["cache-control"]).toContain("no-store")
      await expectGoodPage(page)
    })
  }

  for (const language of ["", "/ar"]) {
    test(`${language}/dashboard leads to an order and to a piece that are clear as well`, async ({
      page,
    }) => {
      await page.goto(`${language}/dashboard/orders`)
      await ordersOn(page).first().click()
      await expect(page).toHaveURL(/\/orders\/\d{8}$/)
      await expectGoodPage(page)

      await page.goto(`${language}/dashboard/pieces`)
      await page
        .getByRole("main")
        .locator('a[href*="/dashboard/pieces/"]:not([href$="/new"])')
        .first()
        .click()
      await expect(page).toHaveURL(/\/pieces\/[\da-f-]{36}$/)
      await expectGoodPage(page)
    })
  }

  test("the menu opens every page", async ({ page, isMobile }) => {
    await page.goto("/dashboard")
    for (const name of [
      "Orders",
      "To make",
      "Pieces",
      "Money",
      "People",
      "History",
      "My account",
      "Overview",
    ]) {
      if (isMobile) await page.getByRole("button", { name: "Open menu" }).click()
      await page.getByRole("navigation", { name: "Dashboard" }).getByRole("link", { name }).click()
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        name === "My account" ? people.owner.name : name,
      )
    }
  })
})

test.describe("for somebody who is not signed in", () => {
  for (const path of ["/dashboard", "/dashboard/orders", "/dashboard/money", "/dashboard/people"]) {
    test(`${path} only asks for the sign-in`, async ({ page }) => {
      await page.goto(path)
      await expect(page).toHaveURL(/\/dashboard\/sign-in/)
      await expect(page.getByRole("navigation", { name: "Dashboard" })).toHaveCount(0)
    })
  }

  for (const path of [
    "/dashboard/sign-in",
    "/ar/dashboard/sign-in",
    "/dashboard/welcome",
    "/ar/dashboard/welcome",
  ]) {
    test(`${path} is clear, accessible and fits a small phone`, async ({ page }) => {
      await page.goto(path)
      await expectGoodPage(page)
    })
  }
})

test.describe("with a wrong password", () => {
  test.use({ expectedErrors: /401/ })

  test("nobody comes in, and nobody learns which addresses exist", async ({ page }) => {
    await page.goto("/dashboard/sign-in")
    await page.getByLabel("Email").fill("nobody@example.com")
    await page.getByLabel("Password", { exact: true }).fill("not the right password")
    await page.getByRole("button", { name: "Sign in" }).click()
    await expect(problemOn(page)).toHaveText("This email and this password do not belong together.")
  })
})
