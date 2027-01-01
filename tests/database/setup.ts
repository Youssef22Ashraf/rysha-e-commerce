import { afterAll, beforeEach, vi } from "vitest"

import { emptyEverything } from "@/scripts/empty"

import { connect } from "./helpers"

/*
 * These tests need PostgreSQL: `pnpm db:start` on your computer, and a service of GitHub in the checks. They only ever
 * use the database shop_test, which is empty before every test.
 */
try {
  process.loadEnvFile(".env.local")
} catch {
  // Then the settings have to be there already.
}
for (const name of ["DATABASE_URL", "DATABASE_OWNER_URL"]) {
  const address = process.env[name]
  if (!address) throw new Error(`${name} is missing. Run \`pnpm db:start\` first.`)
  process.env[name] = address.replace(/\/[^/]+$/, "/shop_test")
}

// Without a page there is nothing to draw again, and nobody is signed in until a test says so.
vi.mock("next/cache", () => ({ refresh: vi.fn() }))
vi.mock("next/root-params", () => ({ locale: () => Promise.resolve("en") }))

const owner = await connect()
beforeEach(() => emptyEverything(owner))
afterAll(() => owner.end())
