import { expect, problemOn } from "../fixtures"
import { browserOf, newName, test } from "./people"

test.use({ storageState: browserOf("owner") })

test("a new piece is added, counted, priced and written into the history", async ({ page }) => {
  const name = newName("Golden Ibis")
  await page.goto("/dashboard/pieces/new")
  await page.getByLabel("Name in English").fill(name)
  await page.getByLabel("Name in Arabic").fill("أبو منجل الذهبي")
  await page.getByLabel("Width in cm").fill("25")
  await page.getByLabel("Height in cm").fill("35")
  await page.getByRole("button", { name: "Save the piece" }).click()
  await expect(page).toHaveURL(/\/dashboard\/pieces$/)

  const piece = page
    .locator("section, div")
    .filter({ has: page.getByRole("heading", { name }) })
    .last()
  const panel = page.getByRole("main").locator("div.grid > *").filter({ has: piece })
  await expect(panel.getByText("No price yet")).toBeVisible()
  await expect(panel.getByText("Made for each order")).toBeVisible()

  await panel.getByRole("button", { name: "Count" }).click()
  await panel.getByLabel("Finished pieces on the shelf").fill("3")
  await panel.getByRole("button", { name: "Save", exact: true }).click()
  await expect(panel.getByText("On the shelf: 3")).toBeVisible()
  await panel.getByRole("button", { name: "Count" }).click()
  await panel.getByLabel("Finished pieces on the shelf").fill("1")
  await panel.getByRole("button", { name: "Save", exact: true }).click()
  await expect(panel.getByText("On the shelf: 1")).toBeVisible()
  await page.getByRole("link", { name: "Only what is running out" }).click()
  await expect(page).toHaveURL(/shelf=low/)
  await expect(panel).toBeVisible()

  await panel.getByRole("link", { name: "Change" }).click()
  await page.getByLabel("Price in pounds").fill("750")
  await page.getByRole("button", { name: "Save the piece" }).click()
  await expect(panel.getByText("EGP 750")).toBeVisible()

  await page.goto("/dashboard/history")
  const lines = page.getByRole("main").getByRole("listitem").filter({ hasText: name })
  for (const action of ["New piece", "Shelf counted", "Size or price changed"]) {
    await expect(lines.filter({ hasText: action }).first()).toBeVisible()
  }
})

test("two sizes that are the same are refused", async ({ page }) => {
  await page.goto("/dashboard/pieces/new")
  await page.getByLabel("Name in English").fill("Twice The Same")
  await page.getByLabel("Name in Arabic").fill("مرتان")
  await page.getByRole("button", { name: "Add a size" }).click()
  for (const index of [0, 1]) {
    await page.getByLabel("Width in cm").nth(index).fill("20")
    await page.getByLabel("Height in cm").nth(index).fill("30")
  }
  await page.getByRole("button", { name: "Save the piece" }).click()
  await expect(problemOn(page)).toHaveText("This size is there twice.")
})
