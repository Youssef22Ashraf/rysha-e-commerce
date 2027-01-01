import { randomInt } from "node:crypto"
import { readFileSync } from "node:fs"

import type { Page } from "@playwright/test"

import { codeOf } from "../../code-of"
import { test as base, expect } from "../fixtures"

/**
 * Online, every browser has an address of its own. The sign-in counts the tries of each address, so without one the
 * tests would stop each other.
 */
export const ownAddress = () => ({
  extraHTTPHeaders: {
    "x-vercel-forwarded-for": `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}`,
  },
})
export const test = base.extend(ownAddress())

/** The people of the test shop. Each one joins with a link, exactly as in the real shop. */
export const people = {
  owner: { name: "Mona", email: "mona@example.com", password: "falcon over the quiet river" },
  staff: { name: "Karim", email: "karim@example.com", password: "blue lotus in the morning" },
  artist: { name: "Huda", email: "huda@example.com", password: "golden reed and black ink" },
} as const
export type PersonOfTests = keyof typeof people

/** Where the browser of a person is kept, so nobody signs in again for every test. */
export const browserOf = (person: PersonOfTests) => `test-results/people/${person}.json`

/** The key of the codes on the phone of the owner. */
export const KEY_FILE = "test-results/people/owner-key.txt"

/** Signs in as the owner, with the password and the code of the phone. */
export async function signInAsOwner(page: Page) {
  const { email, password } = people.owner
  await page.getByLabel("Email").fill(email)
  await page.getByLabel("Password", { exact: true }).fill(password)
  await page.getByRole("button", { name: "Sign in" }).click()
  await page.getByLabel("Code from your phone").fill(codeOf(readFileSync(KEY_FILE, "utf8")))
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByRole("navigation", { name: "Dashboard" })).toBeVisible()
}

/** A name that no test before has used, because a test may run twice in the same shop. */
export const newName = (name: string) => `${name} ${randomInt(1_000_000)}`

/** The rows of the list of orders. Each one leads to its order. */
export const ordersOn = (page: Page) =>
  page.getByRole("main").locator('a[href*="/dashboard/orders/"]:not([href*="/new"], [href*="/file"])')
