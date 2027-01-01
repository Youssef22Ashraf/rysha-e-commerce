import { createHmac } from "node:crypto"
import { hashPassword } from "better-auth/crypto"
import type { Client } from "pg"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { handleSignIn } from "@/server/auth/handler"
import { currentVisitor } from "@/server/auth/visitor"

import { connect } from "./helpers"

/** What the browser of somebody sends. Without a page, React does not remember the answer. */
const browser = { cookies: new Map<string, string>() }
const cookieHeader = () => [...browser.cookies].map(([name, value]) => `${name}=${value}`).join("; ")
vi.mock("next/headers", () => ({ headers: () => Promise.resolve(new Headers({ cookie: cookieHeader() })) }))

const origin = () => process.env.BETTER_AUTH_URL ?? ""

async function ask(address: string, body: unknown = {}, sent: Record<string, string> = {}) {
  const answer = await handleSignIn(
    new Request(`${origin()}/api/auth${address}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin(), Cookie: cookieHeader(), ...sent },
      body: JSON.stringify(body),
    }),
  )
  for (const line of answer.headers.getSetCookie()) {
    const [pair = ""] = line.split(";")
    const at = pair.indexOf("=")
    if (/max-age=0/i.test(line)) browser.cookies.delete(pair.slice(0, at))
    else browser.cookies.set(pair.slice(0, at), pair.slice(at + 1))
  }
  const isJson = answer.headers.get("Content-Type")?.startsWith("application/json")
  return { status: answer.status, body: isJson ? ((await answer.json()) as Record<string, unknown>) : {} }
}

/** The six digits that the phone shows, as RFC 6238 describes them. */
function codeOf(uri: string, moment = Date.now()): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
  const secret = new URL(uri).searchParams.get("secret") ?? ""
  const bits = [...secret].map((letter) => letters.indexOf(letter).toString(2).padStart(5, "0")).join("")
  const key = Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => Number.parseInt(byte, 2)))
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(moment / 30_000)))
  const hash = createHmac("sha1", key).update(counter).digest()
  const start = (hash.at(-1) ?? 0) & 15
  return String((hash.readUInt32BE(start) & 0x7fffffff) % 1_000_000).padStart(6, "0")
}

let client: Client
beforeAll(async () => {
  client = await connect()
})
afterAll(() => client.end())

const email = "mona@example.com"
const password = "a long sentence for the test"
beforeEach(async () => {
  browser.cookies.clear()
  const { rows } = await client.query<{ id: string }>(
    "INSERT INTO person (name, email, role) VALUES ('Mona', $1, 'staff') RETURNING id",
    [email],
  )
  await client.query(
    "INSERT INTO account (user_id, account_id, provider_id, password) VALUES ($1::uuid, $1::uuid::text, 'credential', $2)",
    [rows[0]?.id, await hashPassword(password)],
  )
})

describe("the sign-in", () => {
  it("lets somebody in with the right password, and out again", async () => {
    await expect(currentVisitor()).resolves.toEqual({ state: "stranger" })
    expect((await ask("/sign-in/email", { email, password })).status).toBe(200)
    await expect(currentVisitor()).resolves.toMatchObject({
      state: "inside",
      person: { name: "Mona", role: "staff" },
    })
    expect((await ask("/sign-out")).status).toBe(200)
    await expect(currentVisitor()).resolves.toEqual({ state: "stranger" })
  })

  it("does not say whether the address or the password was wrong", async () => {
    const wrongPassword = await ask("/sign-in/email", { email, password: "another long sentence" })
    const nobody = await ask("/sign-in/email", { email: "nobody@example.com", password })
    expect(wrongPassword.status).toBe(401)
    expect(nobody).toEqual(wrongPassword)
  })

  it("keeps out everybody who was switched off, also with the right password", async () => {
    await ask("/sign-in/email", { email, password })
    await client.query("UPDATE person SET active = false")
    await expect(currentVisitor()).resolves.toEqual({ state: "stranger" })
    browser.cookies.clear()
    expect((await ask("/sign-in/email", { email, password })).status).toBeGreaterThanOrEqual(400)
    await expect(currentVisitor()).resolves.toEqual({ state: "stranger" })
  })

  it("asks for a pause after many tries", async () => {
    const answers: number[] = []
    for (let tries = 0; tries < 12; tries++) {
      answers.push((await ask("/sign-in/email", { email, password: `wrong sentence ${tries}` })).status)
    }
    expect(answers).toContain(429)
    expect(answers.indexOf(429)).toBeLessThanOrEqual(10)
  })

  it("has no other open addresses", async () => {
    await ask("/sign-in/email", { email, password })
    const closed = [
      ...["/sign-up/email", "/update-user", "/change-email", "/change-password", "/delete-user"],
      ...["/request-password-reset", "/reset-password", "/two-factor/disable", "/list-sessions"],
      ...["/two-factor/send-otp", "/two-factor/generate-backup-codes", "/two-factor/get-totp-uri"],
    ]
    for (const address of closed) {
      expect([address, (await ask(address, { password, role: "owner" })).status]).toEqual([address, 404])
    }
    const { rows } = await client.query("SELECT role FROM person")
    expect(rows).toEqual([{ role: "staff" }])
  })

  it("answers nobody who comes from another website", async () => {
    const answer = await ask("/sign-in/email", { email, password }, { Origin: "https://elsewhere.example" })
    expect(answer.status).toBe(403)
    await expect(currentVisitor()).resolves.toEqual({ state: "stranger" })
  })
})

describe("the second step", () => {
  async function setUp() {
    await ask("/sign-in/email", { email, password })
    const { body } = await ask("/two-factor/enable", { password })
    const { totpURI, backupCodes } = body as { totpURI: string; backupCodes: string[] }
    expect((await ask("/two-factor/verify-totp", { code: codeOf(totpURI) })).status).toBe(200)
    await ask("/sign-out")
    return { totpURI, backupCodes }
  }

  it("is asked in every sign-in once it is set up", async () => {
    const { totpURI } = await setUp()
    const first = await ask("/sign-in/email", { email, password })
    expect(first.body).toMatchObject({ twoFactorRedirect: true })
    await expect(currentVisitor()).resolves.toEqual({ state: "stranger" })

    const right = codeOf(totpURI)
    const wrong = String((Number(right) + 1) % 1_000_000).padStart(6, "0")
    expect((await ask("/two-factor/verify-totp", { code: wrong })).status).toBe(401)
    await expect(currentVisitor()).resolves.toEqual({ state: "stranger" })

    expect((await ask("/two-factor/verify-totp", { code: codeOf(totpURI) })).status).toBe(200)
    await expect(currentVisitor()).resolves.toMatchObject({ state: "inside", person: { hasTwoSteps: true } })
  })

  it("accepts a backup code exactly once", async () => {
    const { backupCodes } = await setUp()
    const code = backupCodes[0]
    await ask("/sign-in/email", { email, password })
    expect((await ask("/two-factor/verify-backup-code", { code })).status).toBe(200)
    await expect(currentVisitor()).resolves.toMatchObject({ state: "inside" })
    await ask("/sign-out")
    await ask("/sign-in/email", { email, password })
    expect((await ask("/two-factor/verify-backup-code", { code })).status).toBe(401)
    await expect(currentVisitor()).resolves.toEqual({ state: "stranger" })
  })

  it("is never stored where somebody with the database could read it", async () => {
    const { totpURI, backupCodes } = await setUp()
    const { rows } = await client.query("SELECT * FROM two_factor")
    const stored = JSON.stringify(rows)
    expect(stored).not.toContain(new URL(totpURI).searchParams.get("secret"))
    for (const code of backupCodes) expect(stored).not.toContain(code)
  })
})
