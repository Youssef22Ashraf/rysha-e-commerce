import { readFileSync } from "node:fs"
import { inflateRawSync } from "node:zlib"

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

/** The last file in the download is the table itself. */
function tableIn(file: Buffer): string {
  const start = file.lastIndexOf("PK\u0003\u0004", undefined, "latin1")
  const from = start + 30 + file.readUInt16LE(start + 26)
  return inflateRawSync(file.subarray(from, from + file.readUInt32LE(start + 18))).toString("utf8")
}

test("the files for Excel have every row in both languages", async ({ page }) => {
  for (const [path, column] of [
    ["/dashboard/orders", "Customer"],
    ["/dashboard/money", "Crossed-out amount"],
    ["/ar/dashboard/orders", "العميل"],
  ] as const) {
    await page.goto(path)
    const download = page.waitForEvent("download")
    await page.getByRole("link", { name: /Excel|إكسل/ }).click()
    const file = await download
    expect(file.suggestedFilename(), path).toMatch(/^rysha-(orders|money)-\d{4}-\d{2}-\d{2}\.xlsx$/)
    const table = tableIn(readFileSync(await file.path()))
    expect(table, path).toContain(`>${column}</t>`)
    expect(table.match(/<row /g)?.length, path).toBeGreaterThan(20)
    expect(table.includes("rightToLeft"), path).toBe(path.startsWith("/ar"))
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

test("the keys and a tap show the numbers of one day, also on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto("/dashboard/money?period=month")
  const chart = page.getByRole("group", { name: "In and out" })
  const box = chart.getByRole("status")
  await expect(box).toBeEmpty()
  await chart.focus()
  await page.keyboard.press("End")
  await expect(box).not.toBeEmpty()
  await page.keyboard.press("Escape")
  await expect(box).toBeEmpty()
  await chart.click({ position: { x: 20, y: 60 } })
  // The box has the whole width of the chart, so no name is cut off.
  const [inner, outer] = [await box.locator("> div").boundingBox(), await chart.boundingBox()]
  expect(inner?.width).toBeCloseTo(outer?.width ?? 0, 0)
})

test("a chosen time can be given up again", async ({ page }) => {
  await page.goto("/dashboard?period=week")
  const time = page.getByLabel("Time", { exact: true })
  await time.selectOption("own")
  await page.getByLabel("From").fill("2026-01-01")
  await page.getByRole("button", { name: "Show", exact: true }).click()
  await expect(page).toHaveURL(/from=2026-01-01/)
  await page.goBack()
  await expect(page).toHaveURL(/period=week/)
  await expect(time).toHaveValue("week")
  await expect(page.getByLabel("From")).toHaveCount(0)
})

test("the dates above change every number below", async ({ page }) => {
  await page.goto("/dashboard?period=week")
  const sales = page.getByRole("main").locator("dl dd").first()
  const ofTheWeek = await sales.innerText()
  await page.getByLabel("Time", { exact: true }).selectOption("year")
  await expect(page).toHaveURL(/period=year/)
  await expect(sales).not.toHaveText(ofTheWeek)
})
