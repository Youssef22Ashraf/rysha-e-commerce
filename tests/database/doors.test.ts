import { readdirSync, readFileSync } from "node:fs"
import { randomUUID } from "node:crypto"
import type { Client } from "pg"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { can, roles, type Permission, type Role } from "@/core/permissions"
import { historyText } from "@/features/dashboard/history/text"
import { permissionOf } from "@/server/gate"

import { connect, enterAs, signedIn } from "./helpers"

vi.mock("@/server/auth/visitor", async () => {
  const { signedIn: now } = await import("./helpers")
  return { currentVisitor: () => Promise.resolve(now.visitor) }
})

/** Written by hand on purpose: who changes a permission in the code has to change it here as well. */
const expected: Record<string, Permission | "everybody"> = {
  "account/queries getFrame": "account.own",
  "account/queries getMe": "account.own",
  "history/queries getHistory": "history.see",
  "money/actions addExpense": "money.spend",
  "money/actions undoExpense": "money.spend",
  "money/queries getMoney": "money.see",
  "money/queries getMoneyFile": "money.see",
  "orders/actions addNote": "orders.change",
  "orders/actions addPayment": "payments.add",
  "orders/actions changeDetails": "orders.change",
  "orders/actions keepRest": "payments.undo",
  "orders/actions moveOrder": "orders.change",
  "orders/actions placeOrder": "orders.change",
  "orders/actions undoPayment": "payments.undo",
  "orders/queries getOrder": "orders.see",
  "orders/queries getOrderChoices": "orders.change",
  "orders/queries getOrders": "orders.see",
  "orders/queries getOrdersFile": "reports.see",
  "overview/queries getOverview": "reports.see",
  "people/actions acceptInvitation": "everybody",
  "people/actions changeRole": "people.manage",
  "people/actions invite": "people.manage",
  "people/actions makeResetLink": "people.manage",
  "people/actions setActive": "people.manage",
  "people/queries getPeople": "people.manage",
  "pieces/actions saveCategory": "pieces.change",
  "pieces/actions savePiece": "pieces.change",
  "pieces/actions setStock": "stock.change",
  "pieces/queries getPieceForm": "pieces.change",
  "pieces/queries getPieces": "pieces.see",
  "work/queries getWork": "work.see",
}

/** These only say whether somebody is signed in, and read nothing else. */
const notDoors = ["account/queries getEntrance"]

type Door = (...args: unknown[]) => Promise<unknown>

const folder = "features/dashboard"
const files = readdirSync(folder, { recursive: true, encoding: "utf8" })
  .map((file) => file.replaceAll("\\", "/").replace(/\.ts$/, ""))
  .filter((file) => /\/(actions|queries)$/.test(file))

const doors = new Map<string, Door>()
for (const file of files) {
  const exported: Record<string, unknown> = await import(/* @vite-ignore */ `../../${folder}/${file}`)
  for (const [name, door] of Object.entries(exported)) {
    if (typeof door === "function") doors.set(`${file} ${name}`, door as Door)
  }
}

let client: Client
beforeAll(async () => {
  client = await connect()
})
afterAll(() => client.end())

it("needs exactly the permission that stands in the list, for every door", () => {
  const found = [...doors]
    .filter(([name]) => !notDoors.includes(name))
    .map(([name, door]) => [name, permissionOf(door)])
  expect(Object.fromEntries(found)).toEqual(expected)
})

const actions = Object.entries(expected).filter(
  ([name, needs]) => name.includes("/actions ") && needs !== "everybody",
) as [string, Permission][]
const queries = Object.entries(expected).filter(([name]) => name.includes("/queries ")) as [
  string,
  Permission,
][]
const doorOf = (name: string): Door => {
  const door = doors.get(name)
  if (!door) throw new Error(name)
  return door
}

const nobody = { state: "stranger" } as const
const half = (role: Role) =>
  ({
    state: "half",
    person: { id: randomUUID(), name: "", email: "", role, hasTwoSteps: false },
  }) as const

describe("a change", () => {
  it.each(actions)("%s is refused before anybody reads what was sent", async (name, needs) => {
    const door = doorOf(name)
    signedIn.visitor = nobody
    await expect(door(undefined)).resolves.toEqual({ ok: false, problem: "signed-out" })
    signedIn.visitor = half("owner")
    await expect(door(undefined)).resolves.toEqual({ ok: false, problem: "signed-out" })
    for (const role of roles) {
      await enterAs(client, role)
      await expect(door("nonsense")).resolves.toMatchObject({
        ok: false,
        problem: can(role, needs) ? "invalid" : "forbidden",
      })
    }
  })
})

/** Next.js leaves a page by throwing something that only it understands. */
const wayOut = (door: Door) =>
  door({}).then(
    () => "answer",
    (error: unknown) => String((error as { digest?: unknown }).digest ?? error),
  )

describe("a page", () => {
  it.each(queries)("%s only opens for people with the permission", async (name, needs) => {
    const door = doorOf(name)
    const isFile = name.endsWith("File")
    signedIn.visitor = nobody
    if (isFile) await expect(door({})).resolves.toBeUndefined()
    else expect(await wayOut(door)).toContain("/dashboard/sign-in")
    signedIn.visitor = half("owner")
    if (isFile) await expect(door({})).resolves.toBeUndefined()
    else expect(await wayOut(door)).toContain("/dashboard/two-steps")
    for (const role of roles) {
      if (can(role, needs)) continue
      await enterAs(client, role)
      if (isFile) await expect(door({})).resolves.toBeUndefined()
      else expect(await wayOut(door)).toContain("404")
    }
  })
})

describe("the history", () => {
  it("has a sentence for everything that the server writes down", () => {
    const written = readdirSync("server").flatMap((file) =>
      file.endsWith(".ts")
        ? [
            ...readFileSync(`server/${file}`, "utf8").matchAll(
              /"((?:category|piece|size|stock|expense|person)\.[a-z-]+)"/g,
            ),
          ]
        : [],
    )
    const names = [...new Set(written.map(([, name]) => name))].filter((name) => name !== "person.name")
    expect(names.toSorted()).toEqual(Object.keys(historyText.en.actions).toSorted())
  })
})
