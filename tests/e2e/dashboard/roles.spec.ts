import { randomUUID } from "node:crypto"

import { expect, problemOn } from "../fixtures"
import { browserOf, ownAddress, people, signInAsOwner, test } from "./people"

test.describe("staff", () => {
  test.use({ storageState: browserOf("staff"), expectedErrors: /404/ })

  test("see the orders and the shelf, and no totals, no people and no history", async ({ page }) => {
    await page.goto("/dashboard/orders")
    const menu = page.getByRole("navigation", { name: "Dashboard" }).getByRole("link")
    await expect(menu).toHaveText(["Orders", "To make", "Pieces", "My account"])
    await expect(page.getByRole("main").getByText(/^\d+ orders$/)).toBeVisible()
    await expect(page.getByRole("link", { name: /Excel/ })).toHaveCount(0)
    await page.goto("/dashboard/pieces")
    await expect(page.getByRole("button", { name: "Count" }).first()).toBeVisible()
    await expect(page.getByRole("link", { name: "Add a piece" })).toHaveCount(0)
    for (const path of [
      "/dashboard/money",
      "/dashboard/people",
      "/dashboard/history",
      "/dashboard/pieces/new",
    ]) {
      await page.goto(path)
      await expect(page.getByRole("heading", { level: 1 }), path).toHaveText("This is not here")
    }
  })
})

test.describe("artists", () => {
  test.use({ storageState: browserOf("artist"), expectedErrors: /404/ })

  test("see what has to be made, and nothing about the customers", async ({ page }) => {
    await page.goto("/dashboard")
    await expect(page).toHaveURL(/\/dashboard\/work$/)
    const menu = page.getByRole("navigation", { name: "Dashboard" }).getByRole("link")
    await expect(menu).toHaveText(["To make", "My account"])
    await expect(page.getByRole("main")).not.toContainText(/EGP|\+20|US\$/)
    for (const path of [
      "/dashboard/orders",
      "/dashboard/orders/new",
      "/dashboard/pieces",
      "/dashboard/money",
    ]) {
      await page.goto(path)
      await expect(page.getByRole("heading", { level: 1 }), path).toHaveText("This is not here")
    }
  })
})

test("a new link for an invitation is shown, and the old one stops working", async ({ page, browser }) => {
  const email = `${randomUUID()}@example.com`
  await page.goto("/dashboard/sign-in")
  await signInAsOwner(page)
  await page.goto("/dashboard/people")
  await page.getByRole("button", { name: "Invite somebody" }).click()
  await page.getByLabel("Email address").fill(email)
  await page.getByRole("button", { name: "Make the link" }).click()
  const link = page.getByLabel("Link", { exact: true })
  const first = await link.inputValue()
  await page.getByRole("button", { name: "Done" }).click()

  const waiting = page.getByRole("listitem").filter({ hasText: email })
  await waiting.getByRole("button", { name: "Make a new link" }).click()
  await waiting.getByRole("button", { name: "Make the link" }).click()
  await expect(link).toBeVisible()
  const second = await link.inputValue()
  expect(second).not.toBe(first)

  const theirs = await browser.newPage(ownAddress())
  await theirs.goto(first)
  await theirs.getByLabel("Your name").fill("Too late")
  await theirs.getByLabel("Choose a password").fill("a password that is long enough")
  await theirs.getByRole("button", { name: "Create my account" }).click()
  await expect(problemOn(theirs)).toContainText("This link no longer works")
  // The other language keeps the link.
  await theirs.goto(second)
  await theirs.getByRole("link", { name: "العربية" }).click()
  await expect(theirs).toHaveURL(second.replace("/dashboard", "/ar/dashboard"))
  await expect(theirs.getByLabel("اسمك")).toBeVisible()
  await theirs.close()
})

test("somebody who is switched off is out at once, and comes back with the same account", async ({
  page,
  browser,
}) => {
  const email = `${randomUUID()}@example.com`
  const guest = await browser.newContext(ownAddress())
  const theirs = await guest.newPage()

  await page.goto("/dashboard/sign-in")
  // Only a fresh sign-in may change people, so this test does not use the browser of the other tests.
  await signInAsOwner(page)
  await page.goto("/dashboard/people")
  await page.getByRole("button", { name: "Invite somebody" }).click()
  await page.getByLabel("Email address").fill(email)
  await page.getByRole("button", { name: "Make the link" }).click()
  await theirs.goto(await page.getByLabel("Link", { exact: true }).inputValue())
  await theirs.getByLabel("Your name").fill("Guest Helper")
  await theirs.getByLabel("Choose a password").fill("a door that opens and closes")
  await theirs.getByRole("button", { name: "Create my account" }).click()
  await theirs.getByRole("link", { name: "Later" }).click()
  await expect(theirs.getByRole("heading", { level: 1 })).toHaveText("Orders")

  await page.reload()
  const person = page.getByRole("listitem").filter({ hasText: email })
  await person.getByRole("button", { name: "Switch off" }).click()
  await person.getByRole("button", { name: "Switch off" }).click()
  await expect(person.getByText("Switched off")).toBeVisible()
  await theirs.goto("/dashboard/orders")
  await expect(theirs).toHaveURL(/\/sign-in/)

  await person.getByRole("button", { name: "Switch on again" }).click()
  await expect(person.getByText("Staff", { exact: true })).toBeVisible()

  // A link for a new password does not ask for the name again.
  await person.getByRole("button", { name: "New password link" }).click()
  await person.getByRole("button", { name: "Make the link" }).click()
  const reset = await browser.newPage(ownAddress())
  await reset.goto(await page.getByLabel("Link", { exact: true }).inputValue())
  await expect(reset.getByLabel("New password")).toBeVisible()
  await expect(reset.getByLabel("Your name")).toHaveCount(0)
  await reset.close()
  await theirs.getByLabel("Email").fill(email)
  await theirs.getByLabel("Password", { exact: true }).fill("a door that opens and closes")
  await theirs.getByRole("button", { name: "Sign in" }).click()
  await expect(theirs.getByRole("heading", { level: 1 })).toHaveText("Orders")

  const me = page.getByRole("listitem").filter({ hasText: people.owner.email })
  await expect(me.getByText("This is you")).toBeVisible()
  await expect(me.getByRole("button")).toHaveCount(0)
  await guest.close()
})
