import type { Page } from "@playwright/test"

import { expect, problemOn } from "../fixtures"
import { browserOf, newName, ordersOn, test } from "./people"

test.use({ storageState: browserOf("staff") })

/** One line of the sums on the page of an order. */
const sum = (page: Page, name: string) =>
  page
    .getByRole("main")
    .locator("dl > div")
    .filter({ has: page.getByText(name, { exact: true }) })
    .locator("dd")

const state = (page: Page) => page.getByRole("listitem").and(page.locator("[aria-current=step]"))

/** Writes down an order of custom work, and opens its page. */
async function writeDown(page: Page, { customer, price }: { customer: string; price: string }) {
  await page.goto("/dashboard/orders/new")
  await page.getByRole("button", { name: "Add custom work" }).click()
  await page
    .getByRole("button", { name: /^Remove/ })
    .first()
    .click()
  await page.getByLabel("What is it?").fill("Certificates for a school")
  await page.getByLabel(/^Price for one/).fill(price)
  await page.getByLabel("Name", { exact: true }).fill(customer)
  await page.getByLabel("Where is it now?").selectOption("New")
  await page.getByLabel(/^Phone/).fill("0100 123 4567")
  await page.getByRole("button", { name: "Save the order" }).click()
  await expect(page).toHaveURL(/\/orders\/\d{8}$/)
}

test("an order is written down with Arabic digits, and mistakes are marked", async ({ page }) => {
  await page.goto("/dashboard/orders/new")
  await page.getByRole("button", { name: "Save the order" }).click()
  await expect(page.getByLabel("Piece", { exact: true })).toBeFocused()

  await page.getByLabel("Piece", { exact: true }).selectOption("Pharaonic Cartouche & Lotus")
  await page.getByLabel("Size").selectOption({ index: 1 })
  await expect(page.getByLabel(/^Price for one/)).not.toHaveValue("")
  await page.getByLabel(/^Price for one/).fill("٥٠٠")
  await page.getByLabel("How many").fill("٢")
  await page.getByLabel("Name in the cartouche").fill("Nefertari")
  await page.getByLabel("Name", { exact: true }).fill("Sara Adel")
  await page.getByLabel(/^Phone/).fill("0100 123")
  await page.getByLabel(/^Delivery fee/).fill("65")
  await page.getByLabel("Take the pieces from the shelf").uncheck()
  await page.getByLabel("Yes, write down a payment").check()
  await page.getByLabel(/^Amount/).fill("300")

  await page.getByRole("button", { name: "Save the order" }).click()
  await expect(page.getByLabel(/^Phone/)).toBeFocused()
  await expect(page.getByLabel(/^Phone/)).toHaveAttribute("aria-invalid", "true")

  await page.getByLabel(/^Phone/).fill("0100 123 4567")
  await page.getByRole("button", { name: "Save the order" }).click()
  await expect(page).toHaveURL(/\/orders\/\d{8}$/)
  await expect(sum(page, "Total")).toHaveText("EGP 1,065.00")
  await expect(sum(page, "Paid")).toHaveText("EGP 300.00")
  await expect(sum(page, "Still open")).toHaveText("EGP 765.00")
  await expect(page.getByText("Nefertari")).toBeVisible()
})

test("an order goes its way until it is paid and delivered", async ({ page }) => {
  const customer = newName("Way Of An Order")
  await writeDown(page, { customer, price: "1000" })
  await expect(state(page)).toContainText("New")
  for (const [button, step] of [
    ["Confirm the order", "Confirmed"],
    ["Start making it", "Being made"],
    ["It is ready", "Ready"],
  ] as const) {
    await page.getByRole("button", { name: button }).click()
    await expect(state(page)).toContainText(step)
  }
  await page.getByRole("button", { name: "Back to “Being made”" }).click()
  await expect(state(page)).toContainText("Being made")
  await page.getByRole("button", { name: "It is ready" }).click()

  await page.getByRole("button", { name: "It is on its way" }).click()
  await page.getByLabel(/^Delivery company/).fill("Bosta")
  await page.getByLabel(/^Shipment number/).fill("778899")
  await page.getByRole("button", { name: "It is on its way" }).click()
  await expect(state(page)).toContainText("On its way")
  await expect(page.getByText("778899")).toBeVisible()

  await page.getByRole("button", { name: "Write down a payment" }).click()
  await page.getByLabel("Amount").fill("5000")
  await page.getByRole("button", { name: "Save the payment" }).click()
  await expect(problemOn(page)).toHaveText("This is more than the customer still has to pay.")
  await page.getByLabel("Amount").fill("1000")
  await page.getByRole("button", { name: "Save the payment" }).click()
  await expect(sum(page, "Paid")).toHaveText("EGP 1,000.00")
  await expect(sum(page, "Still open")).toHaveCount(0)

  await page.getByRole("button", { name: "It was delivered" }).click()
  await expect(state(page)).toContainText("Delivered")

  await page.goto("/dashboard/orders")
  await page.getByRole("searchbox").fill(customer.toLowerCase())
  await page.getByRole("searchbox").press("Enter")
  await expect(ordersOn(page)).toHaveCount(1)
})

test("a cancelled order says why, and reminds of the money to give back", async ({ page }) => {
  await writeDown(page, { customer: "Cancelled Order", price: "400" })
  await page.getByRole("button", { name: "Write down a payment" }).click()
  await page.getByLabel("Amount").fill("400")
  await page.getByRole("button", { name: "Save the payment" }).click()
  await expect(sum(page, "Paid")).toHaveText("EGP 400.00")

  await page.getByRole("button", { name: "Cancel the order" }).click()
  await expect(page.getByText("This cannot be undone.")).toBeVisible()
  await page.getByRole("button", { name: "Go back" }).click()
  // The keyboard goes on where it was.
  await expect(page.getByRole("button", { name: "Cancel the order" })).toBeFocused()
  await page.getByRole("button", { name: "Cancel the order" }).click()
  await page.getByRole("button", { name: "Cancel the order" }).click()
  await expect(page.getByLabel("Why?")).toBeFocused()
  await page.getByLabel("Why?").fill("The event was moved")
  await page.getByRole("button", { name: "Cancel the order" }).click()
  await expect(page.getByText("The event was moved").first()).toBeVisible()
  await expect(sum(page, "To give back")).toHaveText("EGP 400.00")

  await page.getByRole("button", { name: "Give money back" }).click()
  await expect(page.getByLabel("Amount")).toHaveValue("400")
  await page.getByRole("button", { name: "Save the refund" }).click()
  await expect(sum(page, "To give back")).toHaveCount(0)
  await expect(page.getByText("Given back").first()).toBeVisible()
})

test("prices of one currency never stay for the other one", async ({ page }) => {
  await page.goto("/dashboard/orders/new")
  await page.getByLabel("Piece", { exact: true }).selectOption("Pharaonic Cartouche & Lotus")
  await page.getByLabel("Size").selectOption({ index: 1 })
  await page.getByLabel(/^Price for one/).fill("333")
  await page.getByLabel(/^Delivery fee/).fill("65")
  await page.getByLabel("Currency").selectOption("US dollars")
  await expect(page.getByLabel(/^Price for one/)).not.toHaveValue("333")
  await expect(page.getByLabel(/^Delivery fee/)).toHaveValue("")
})

test("details change, and a note stays with the order", async ({ page }) => {
  await writeDown(page, { customer: "Wrong Nmae", price: "250" })
  await page.getByRole("button", { name: "Change" }).click()
  await page.getByLabel("Name", { exact: true }).fill("Right Name")
  await page.getByLabel(/^Promised for/).fill("2030-01-15")
  await page.getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("Right Name").first()).toBeVisible()
  await expect(page.getByText("15 Jan 2030").first()).toBeVisible()

  await page.getByRole("button", { name: "Write a note" }).click()
  await page.getByLabel("Note for the team").fill("The customer comes on Thursday")
  await page.getByRole("button", { name: "Save", exact: true }).click()
  await expect(page.getByText("The customer comes on Thursday")).toBeVisible()
  await expect(page.getByText("Details changed")).toBeVisible()
})
