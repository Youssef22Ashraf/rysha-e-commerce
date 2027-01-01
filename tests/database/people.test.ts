import { randomUUID } from "node:crypto"
import type { Client } from "pg"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { getHistory } from "@/features/dashboard/history/queries"
import {
  acceptInvitation,
  changeRole,
  invite,
  makeResetLink,
  setActive,
} from "@/features/dashboard/people/actions"
import { getPeople } from "@/features/dashboard/people/queries"

import { connect, enterAs, signedIn } from "./helpers"

vi.mock("@/server/auth/visitor", async () => {
  const { signedIn: now } = await import("./helpers")
  return { currentVisitor: () => Promise.resolve(now.visitor) }
})

let client: Client
beforeAll(async () => {
  client = await connect()
})
afterAll(() => client.end())

const password = "a long sentence for the test"
// The list of stolen passwords is on the internet. Here it knows nothing, or exactly what a test says.
const list = vi.fn<(address: string) => Response>()
beforeEach(() => {
  list.mockReset().mockImplementation(() => new Response(""))
  vi.stubGlobal("fetch", (address: string) => Promise.resolve(list(address)))
})

const tokenOf = (result: Awaited<ReturnType<typeof invite>>) => {
  if (!result.ok) throw new Error(result.problem)
  return result.answer.token
}

describe("an invitation", () => {
  it("lets exactly one person in, with the role that the owner chose", async () => {
    await enterAs(client, "owner")
    const token = tokenOf(await invite({ email: " Mona@Example.com ", role: "staff" }))
    signedIn.visitor = { state: "stranger" }
    const answers = await Promise.all(
      [1, 2, 3].map(() => acceptInvitation({ token, name: "Mona", password })),
    )
    expect(await acceptInvitation({ token, name: null, password })).toMatchObject({ fields: ["name"] })
    expect(answers.filter(({ ok }) => ok)).toEqual([{ ok: true, answer: { email: "mona@example.com" } }])
    expect(answers.filter(({ ok }) => !ok)).toMatchObject([
      { problem: "link-invalid" },
      { problem: "link-invalid" },
    ])
    const { rows } = await client.query("SELECT role, active FROM person WHERE email = 'mona@example.com'")
    expect(rows).toEqual([{ role: "staff", active: true }])
  })

  it("is never stored, only its fingerprint", async () => {
    await enterAs(client, "owner")
    const token = tokenOf(await invite({ email: "mona@example.com", role: "staff" }))
    const { rows } = await client.query<{ all: string }>(
      "SELECT (SELECT json_agg(i)::text FROM invitation i) || (SELECT json_agg(a)::text FROM audit_log a) AS all",
    )
    expect(rows[0]?.all).toContain("mona@example.com")
    expect(rows[0]?.all).not.toContain(token)
  })

  it("stops working after two days, after a newer one, and when its owner leaves", async () => {
    await enterAs(client, "owner")
    const old = tokenOf(await invite({ email: "mona@example.com", role: "staff" }))
    const newer = tokenOf(await invite({ email: "mona@example.com", role: "artist" }))
    const accept = (token: string) => acceptInvitation({ token, name: "Mona", password })
    expect(await accept(old)).toMatchObject({ problem: "link-invalid" })
    await client.query(
      "UPDATE invitation SET created_at = now() - interval '3 days', expires_at = now() - interval '1 minute'",
    )
    expect(await accept(newer)).toMatchObject({ problem: "link-invalid" })

    const second = await enterAs(client, "owner", "second")
    const last = tokenOf(await invite({ email: "nour@example.com", role: "staff" }))
    await enterAs(client, "owner", "third")
    await setActive({ id: second.id, active: false })
    expect(await accept(last)).toMatchObject({ problem: "link-invalid" })
  })

  it("is checked before the password, so strangers cannot keep the server busy", async () => {
    const answer = await acceptInvitation({ token: "made-up", name: "Nobody", password })
    expect(answer).toMatchObject({ problem: "link-invalid" })
    expect(list).not.toHaveBeenCalled()
  })

  it("refuses short and stolen passwords, and keeps the link for another try", async () => {
    await enterAs(client, "owner")
    const token = tokenOf(await invite({ email: "mona@example.com", role: "staff" }))
    const accept = (typed: string) => acceptInvitation({ token, name: "Mona", password: typed })
    expect(await accept("elevenchars")).toMatchObject({ problem: "password-short" })
    const { createHash } = await import("node:crypto")
    const fingerprint = createHash("sha1").update("password1234").digest("hex").toUpperCase()
    list.mockImplementation((address) => {
      expect(address.endsWith(`/${fingerprint.slice(0, 5)}`)).toBe(true)
      return new Response(`0000:3\r\n${fingerprint.slice(5)}:42`)
    })
    expect(await accept("password1234")).toMatchObject({ problem: "password-leaked" })
    list.mockImplementation(() => {
      throw new Error("No internet")
    })
    expect(await accept(password)).toMatchObject({ problem: "unexpected" })
    vi.stubGlobal("fetch", () => Promise.reject(new Error("No internet")))
    expect(await accept(password)).toMatchObject({ ok: true })
  })
})

describe("owners", () => {
  it("can never all disappear", async () => {
    const first = await enterAs(client, "owner", "first")
    const second = await enterAs(client, "owner", "second")
    const asFirst = { ...signedIn.visitor }
    expect(await changeRole({ id: second.id, from: "owner", to: "staff" })).toMatchObject({
      problem: "not-yourself",
    })
    // Both try to remove the other one at the same moment.
    const remove = async (me: typeof first, other: typeof first) => {
      signedIn.visitor = { state: "inside", person: me, sessionId: randomUUID(), since: new Date() }
      return await setActive({ id: other.id, active: false })
    }
    const results = await Promise.all([remove(first, second), remove(second, first)])
    expect(results.filter(({ ok }) => ok)).toHaveLength(1)
    const { rows } = await client.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM person WHERE role = 'owner' AND active",
    )
    expect([rows[0]?.count, asFirst.state]).toEqual([1, "inside"])
    // The database refuses it too, for everybody.
    await expect(client.query("UPDATE person SET active = false")).rejects.toThrow()
  })

  it("prove again who they are before they change people", async () => {
    const owner = await enterAs(client, "owner")
    signedIn.visitor = {
      state: "inside",
      person: owner,
      sessionId: randomUUID(),
      since: new Date(Date.now() - 11 * 60 * 1000),
    }
    expect(await invite({ email: "mona@example.com", role: "owner" })).toMatchObject({ problem: "ask-again" })
  })
})

it("closes every session of a person who is switched off", async () => {
  const staff = await enterAs(client, "staff")
  await client.query(
    "INSERT INTO session (user_id, token, expires_at) VALUES ($1, 'x', now() + interval '1 day')",
    [staff.id],
  )
  await enterAs(client, "owner")
  await setActive({ id: staff.id, active: false })
  const { rows } = await client.query("SELECT id FROM session")
  expect(rows).toEqual([])
  const { people } = await getPeople()
  expect(people).toMatchObject([
    { name: "staff", active: false },
    { name: "owner", active: true },
  ])
  const { lines } = await getHistory(1)
  expect(lines).toMatchObject([{ action: "person.off", who: "owner", subject: "staff" }])
})

it("gives a new password through a link, and ends all sessions", async () => {
  await enterAs(client, "owner")
  const join = tokenOf(await invite({ email: "mona@example.com", role: "staff" }))
  await acceptInvitation({ token: join, name: "Mona", password })
  const { rows } = await client.query<{ id: string; password: string }>(
    "SELECT p.id, a.password FROM person p JOIN account a ON a.user_id = p.id WHERE email = 'mona@example.com'",
  )
  const [mona] = rows
  if (!mona) throw new Error("No person")
  await client.query(
    "INSERT INTO session (user_id, token, expires_at) VALUES ($1, 'x', now() + interval '1 day')",
    [mona.id],
  )
  const token = tokenOf(await makeResetLink({ id: mona.id }))
  // The page behind this link does not ask for the name again.
  expect(token).toMatch(/^reset\./)
  expect(await acceptInvitation({ token, name: null, password: `${password}!` })).toMatchObject({ ok: true })
  const after = await client.query<{ password: string; sessions: number }>(
    "SELECT password, (SELECT count(*)::int FROM session) AS sessions FROM account WHERE user_id = $1",
    [mona.id],
  )
  expect(after.rows[0]?.sessions).toBe(0)
  expect(after.rows[0]?.password).not.toBe(mona.password)
})
