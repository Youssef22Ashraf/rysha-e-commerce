import { readFileSync } from "node:fs"

import type { Page } from "@playwright/test"

import { expect } from "../fixtures"
import { browserOf, newName, ordersOn, test } from "./people"

test.use({ storageState: browserOf("owner") })
// The tests read the same sums, so one waits for the other.
test.describe.configure({ mode: "serial" })

const spent = async (page: Page) => {
  const number = page
    .getByRole("main")
    .locator("dl > div")
    .filter({ has: page.getByText("Spent", { exact: true }) })
    .locator("dd")
    .first()
  return Number((await number.innerText()).replace(/[^\d.]/g, ""))
}

test("spending counts at once, and no longer when it is crossed out", async ({ page }) => {
  const seller = newName("Seller")
  await page.goto("/dashboard/money")
  const before = await spent(page)
  await page.getByRole("button", { name: "Write down spending" }).click()
  await page.getByLabel("Amount").fill("١٢٠")
  await page.getByLabel(/^Note/).fill(seller)
  await page.getByRole("button", { name: "Save the spending" }).click()
  const entry = page.getByRole("listitem").filter({ hasText: seller })
  await expect(entry).toBeVisible()
  await expect.poll(() => spent(page)).toBe(before + 120)

  await entry.getByRole("button", { name: "Cross out" }).click()
  await entry.getByRole("button", { name: "Cross out" }).click()
  await expect(entry.getByText("crossed out")).toBeVisible()
  await expect.poll(() => spent(page)).toBe(before)
})

test("the files for Excel open in both languages", async ({ page }) => {
  for (const [path, column] of [
    ["/dashboard/orders", "Customer"],
    ["/dashboard/money", "Crossed out"],
    ["/ar/dashboard/orders", "العميل"],
  ] as const) {
    await page.goto(path)
    const download = page.waitForEvent("download")
    await page.getByRole("link", { name: /Excel|إكسل/ }).click()
    const text = readFileSync(await (await download).path(), "utf8")
    // Without this mark, Excel would show Arabic letters as nonsense.
    expect(text.startsWith("\uFEFF"), path).toBe(true)
    expect(text.split("\r\n")[0], path).toContain(column)
    expect(text.split("\r\n").length, path).toBeGreaterThan(20)
  }
})

test("a number of a chart leads to the orders behind it", async ({ page }) => {
  await page.goto("/dashboard?period=all")
  const link = page
    .getByRole("main")
    .getByRole("link", { name: /Instagram/ })
    .first()
  await link.click()
  await expect(page).toHaveURL(/channel=instagram/)
  await expect(page.getByLabel("Came from")).toHaveValue("instagram")
  await expect(ordersOn(page).first()).toBeVisible()
})

test("the dates above change every number below", async ({ page }) => {
  await page.goto("/dashboard?period=week")
  const sales = page.getByRole("main").locator("dl dd").first()
  const ofTheWeek = await sales.innerText()
  await page.getByLabel(/Time|Period/).selectOption("year")
  await expect(page).toHaveURL(/period=year/)
  await expect(sales).not.toHaveText(ofTheWeek)
})
