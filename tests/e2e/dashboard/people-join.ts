import { execFileSync } from "node:child_process"
import { mkdirSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"

import type { Browser, Page } from "@playwright/test"

import { codeOf } from "../../code-of"
import { expect, problemOn } from "../fixtures"
import { browserOf, KEY_FILE, ownAddress, people, type PersonOfTests, signInAsOwner, test } from "./people"

const script = (file: string, argument: string) =>
  execFileSync(
    process.execPath,
    ["node_modules/tsx/dist/cli.mjs", "--conditions=react-server", `scripts/${file}`, argument],
    { encoding: "utf8" },
  )

/** Opens the link of an invitation, and chooses a name and a password. */
async function join(page: Page, link: string, person: PersonOfTests) {
  await page.goto(link)
  await page.getByLabel("Your name").fill(people[person].name)
  await page.getByLabel("Choose a password").fill("too short")
  await page.getByRole("button", { name: "Create my account" }).click()
  await expect(problemOn(page)).toContainText("at least 12 characters")
  await page.getByLabel("Choose a password").fill(people[person].password)
  await page.getByRole("button", { name: "Create my account" }).click()
  await expect(page.getByRole("heading", { name: "Protect your account" })).toBeVisible()
}

async function joinAsGuest(browser: Browser, link: string, person: PersonOfTests, firstPage: string) {
  const context = await browser.newContext(ownAddress())
  const page = await context.newPage()
  await join(page, link, person)
  await page.getByRole("link", { name: "Later" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(firstPage)
  await context.storageState({ path: browserOf(person) })
  await context.close()

  const late = await browser.newPage(ownAddress())
  await late.goto(link)
  await late.getByLabel("Your name").fill("Somebody else")
  await late.getByLabel("Choose a password").fill("a password that is long enough")
  await late.getByRole("button", { name: "Create my account" }).click()
  await expect(problemOn(late)).toContainText("This link no longer works")
  await late.close()
}

test("the owner joins, protects the account and invites the others", async ({ page, browser }) => {
  test.setTimeout(120_000)
  script("example-shop.ts", "shop_browser")
  const link = script("first-owner.ts", people.owner.email).trim().split("\n").at(-1) ?? ""

  await join(page, link, "owner")
  await page.getByLabel("Your password once more").fill(people.owner.password)
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByRole("img", { name: "Picture to scan with the app" })).toBeVisible()
  const key = await page.getByText("No camera?").locator("bdi").innerText()
  mkdirSync(dirname(KEY_FILE), { recursive: true })
  writeFileSync(KEY_FILE, key)
  await page.getByLabel("Type the code").fill(codeOf(key))
  await page.getByRole("button", { name: "Turn it on" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Overview")

  await page.getByRole("button", { name: "Sign out" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sign in")
  await signInAsOwner(page)
  await page.context().storageState({ path: browserOf("owner") })

  for (const [person, role, firstPage] of [
    ["staff", "Staff", "Orders"],
    ["artist", "Artist", "To make"],
  ] as const) {
    await page.goto("/dashboard/people")
    await page.getByRole("button", { name: "Invite somebody" }).click()
    await page.getByLabel("Email address").fill(people[person].email)
    await page.getByLabel("Role", { exact: true }).selectOption(role)
    await page.getByRole("button", { name: "Make the link" }).click()
    const invitation = await page.getByLabel("Link", { exact: true }).inputValue()
    // After this one, the form is there again for the next person.
    await page.getByRole("button", { name: "Done" }).click()
    await expect(page.getByRole("button", { name: "Invite somebody" })).toBeFocused()
    await page.getByRole("button", { name: "Invite somebody" }).click()
    await expect(page.getByLabel("Email address")).toBeFocused()
    await joinAsGuest(browser, invitation, person, firstPage)
  }
})
