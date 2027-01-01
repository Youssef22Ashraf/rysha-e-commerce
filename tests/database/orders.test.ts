import { randomUUID } from "node:crypto"
import type { Client } from "pg"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { addDays, dayOf } from "@/core/period"
import {
  addNote,
  addPayment,
  changeDetails,
  keepRest,
  moveOrder,
  placeOrder,
  undoPayment,
} from "@/features/dashboard/orders/actions"
import { getOrder, getOrderChoices, getOrders, getOrdersFile } from "@/features/dashboard/orders/queries"
import { getOverview } from "@/features/dashboard/overview/queries"

import { addPiece, connect, enterAs, newOrder, signedIn } from "./helpers"

vi.mock("@/server/auth/visitor", async () => {
  const { signedIn: now } = await import("./helpers")
  return { currentVisitor: () => Promise.resolve(now.visitor) }
})

let client: Client
beforeAll(async () => {
  client = await connect()
})
afterAll(() => client.end())

const shelf = async (sizeId: string) => {
  const { rows } = await client.query<{ available: number | null }>(
    "SELECT available FROM piece_size WHERE id = $1",
    [sizeId],
  )
  return rows[0]?.available
}
const countOf = async (table: string) => {
  const { rows } = await client.query<{ count: number }>(`SELECT count(*)::int AS count FROM ${table}`)
  return rows[0]?.count
}
const numberOf = (result: Awaited<ReturnType<typeof placeOrder>>) => {
  if (!result.ok) throw new Error(result.problem)
  return result.answer.number
}
const pay = (orderId: string, amount: number, changes: Record<string, unknown> = {}) =>
  addPayment({
    requestKey: randomUUID(),
    orderId,
    kind: "in",
    method: "instapay",
    amount,
    paidOn: "2026-12-21",
    reference: "",
    ...changes,
  })

describe("a new order", () => {
  it("keeps everything that was agreed, and calculates the sum itself", async () => {
    await enterAs(client, "staff")
    const { sizeId, categoryId } = await addPiece(client)
    const lines = [
      { ...newOrder(sizeId).lines[0], cartoucheName: " Sara ", quantity: 2, unitPrice: 450_00 },
      { kind: "custom", categoryId, title: "Certificates for a school", quantity: 200, unitPrice: 85_50 },
    ]
    const result = await placeOrder(newOrder(sizeId, { lines, placedOn: "2026-12-31" }))
    const order = await getOrder(numberOf(result))
    expect(order).toMatchObject({
      step: "new",
      subtotal: 2 * 450_00 + 200 * 85_50,
      total: 2 * 450_00 + 200 * 85_50 + 60_00,
      paid: 0,
      region: "GZ",
      contact: { name: "Sara", phone: "+201001234567", address: null, note: null },
    })
    expect(order?.placedAt.toISOString()).toBe("2026-12-31T10:00:00.000Z")
    expect(order?.lines).toMatchObject([
      { titleEn: "lotus", cartoucheName: "Sara", quantity: 2, total: 900_00, widthCm: 30 },
      { titleEn: "Certificates for a school", cartoucheName: null, total: 17100_00, widthCm: null },
    ])
    expect(order?.events).toMatchObject([{ kind: "placed", step: "new", who: "staff" }])
  })

  it("is saved once, also when the button is pressed many times", async () => {
    await enterAs(client, "owner")
    const { sizeId } = await addPiece(client, { available: 5 })
    const order = newOrder(sizeId, { paid: { method: "cash", amount: 100_00, reference: "" } })
    const results = await Promise.all(Array.from({ length: 6 }, () => placeOrder(order)))
    expect(new Set(results.map(numberOf)).size).toBe(1)
    expect([await countOf("orders"), await countOf("payment"), await shelf(sizeId)]).toEqual([1, 1, 4])
  })

  it("refuses wrong input by name, and saves nothing", async () => {
    await enterAs(client, "owner")
    const { sizeId } = await addPiece(client)
    const wrong = {
      contact: { name: " ", phone: "12", address: "", note: "" },
      country: "XX",
      placedOn: "2026-02-30",
      lines: [{ ...newOrder(sizeId).lines[0], quantity: 0 }],
    }
    const result = await placeOrder(newOrder(sizeId, wrong))
    expect(result).toMatchObject({ ok: false, problem: "invalid" })
    expect(result.ok ? [] : result.fields?.toSorted()).toEqual([
      "contact.name",
      "contact.phone",
      "country",
      "lines.0.quantity",
      "placedOn",
    ])
    expect(await placeOrder(newOrder(sizeId, { total: 1 }))).toMatchObject({ problem: "invalid" })
    expect(await placeOrder(newOrder(randomUUID()))).toMatchObject({ problem: "not-found" })
    expect(await countOf("orders")).toBe(0)
  })
})

describe("an order that was saved already", () => {
  it("is not saved again with other numbers, and the person gets to know it", async () => {
    await enterAs(client, "owner")
    const { sizeId } = await addPiece(client)
    const order = newOrder(sizeId)
    const number = numberOf(await placeOrder(order))
    expect(numberOf(await placeOrder(order))).toBe(number)
    expect(await placeOrder({ ...order, deliveryFee: 90_00 })).toMatchObject({ problem: "already-saved" })

    const id = (await getOrder(number))?.id ?? ""
    const requestKey = randomUUID()
    await pay(id, 100_00, { requestKey })
    expect(await pay(id, 150_00, { requestKey })).toMatchObject({ problem: "already-saved" })
    expect((await getOrder(number))?.paid).toBe(100_00)
  })
})

it("refuses days that cannot be right, such as the year 26 or tomorrow", async () => {
  await enterAs(client, "owner")
  const { sizeId } = await addPiece(client)
  const number = numberOf(await placeOrder(newOrder(sizeId)))
  const id = (await getOrder(number))?.id ?? ""
  for (const day of ["0026-12-20", "1999-12-31", addDays(dayOf(new Date()), 1)]) {
    expect(await placeOrder(newOrder(sizeId, { placedOn: day })), day).toMatchObject({ fields: ["placedOn"] })
    expect(await pay(id, 10_00, { paidOn: day }), day).toMatchObject({ fields: ["paidOn"] })
  }
})

it("needs a price, because an order for nothing is a mistake", async () => {
  await enterAs(client, "owner")
  const { sizeId } = await addPiece(client)
  const lines = [{ ...newOrder(sizeId).lines[0], unitPrice: 0 }]
  expect(await placeOrder(newOrder(sizeId, { lines, deliveryFee: 0 }))).toMatchObject({ problem: "no-price" })
})

it("offers no pieces of a category that is switched off", async () => {
  await enterAs(client, "owner")
  await addPiece(client)
  const other = await addPiece(client, { slug: "basmala", category: "islamic" })
  await client.query("UPDATE category SET active = false WHERE slug = 'pharaonic'")
  const { pieces, categories } = await getOrderChoices()
  expect([pieces.map(({ id }) => id), categories.map(({ id }) => id)]).toEqual([
    [other.pieceId],
    [other.categoryId],
  ])
})

it("never lets two people overwrite the details of each other", async () => {
  await enterAs(client, "staff")
  const { sizeId } = await addPiece(client)
  const number = numberOf(await placeOrder(newOrder(sizeId)))
  const order = await getOrder(number)
  const change = (name: string, seen = order?.updatedAt.toISOString() ?? "") =>
    changeDetails({ id: order?.id ?? "", seen, name, phone: "", address: "", note: "", dueOn: null })
  expect(await change("Sara Adel")).toMatchObject({ ok: true })
  expect(await change("Sarah")).toMatchObject({ problem: "changed-meanwhile" })
  const newer = await getOrder(number)
  expect(newer?.contact?.name).toBe("Sara Adel")
  expect(await change("Sarah", newer?.updatedAt.toISOString())).toMatchObject({ ok: true })
})

describe("the shelf", () => {
  it("sells the last pieces only once, also when many people buy at the same moment", async () => {
    await enterAs(client, "owner")
    const { sizeId } = await addPiece(client, { available: 3 })
    const results = await Promise.all(Array.from({ length: 8 }, () => placeOrder(newOrder(sizeId))))
    expect(results.filter(({ ok }) => ok)).toHaveLength(3)
    for (const result of results) {
      if (!result.ok) expect(result.problem).toBe("not-enough-stock")
    }
    expect([await shelf(sizeId), await countOf("orders")]).toEqual([0, 3])
  })

  it("counts the same size in two lines together", async () => {
    await enterAs(client, "owner")
    const { sizeId } = await addPiece(client, { available: 3 })
    const line = { ...newOrder(sizeId).lines[0], quantity: 2 }
    const result = await placeOrder(newOrder(sizeId, { lines: [line, { ...line, papyrus: "aged" }] }))
    expect(result).toMatchObject({ problem: "not-enough-stock" })
    expect(await shelf(sizeId)).toBe(3)
  })

  it("gets the pieces of a cancelled order back, once", async () => {
    await enterAs(client, "owner")
    const { sizeId } = await addPiece(client, { available: 3 })
    const order = await getOrder(numberOf(await placeOrder(newOrder(sizeId))))
    const cancel = {
      id: order?.id ?? "",
      from: "new" as const,
      to: "cancelled" as const,
      courier: "",
      trackingNumber: "",
    }
    expect(await shelf(sizeId)).toBe(2)
    expect(await moveOrder({ ...cancel, reason: "" })).toMatchObject({ problem: "invalid" })
    const results = await Promise.all(
      [1, 2, 3].map(() => moveOrder({ ...cancel, reason: "Changed her mind" })),
    )
    expect(results.filter(({ ok }) => ok)).toHaveLength(1)
    expect(await shelf(sizeId)).toBe(3)
  })

  it("stays as it is for an old order, and for sizes that are made for each order", async () => {
    await enterAs(client, "owner")
    const counted = await addPiece(client, { available: 0 })
    const made = await addPiece(client, { slug: "eye" })
    expect(
      await placeOrder(newOrder(counted.sizeId, { takesStock: false, step: "delivered" })),
    ).toMatchObject({
      ok: true,
    })
    expect(await placeOrder(newOrder(made.sizeId))).toMatchObject({ ok: true })
    expect([await shelf(counted.sizeId), await shelf(made.sizeId)]).toEqual([0, null])
  })
})

describe("the steps", () => {
  it("go forward, and one step back after a mistake", async () => {
    await enterAs(client, "staff")
    const { sizeId } = await addPiece(client)
    const number = numberOf(await placeOrder(newOrder(sizeId)))
    const id = (await getOrder(number))?.id ?? ""
    const move = (from: string, to: string, more = {}) =>
      moveOrder({ id, from, to, reason: "", courier: "", trackingNumber: "", ...more } as never)
    expect(await move("new", "sent")).toMatchObject({ problem: "step-not-possible" })
    for (const [from, to] of [
      ["new", "confirmed"],
      ["confirmed", "new"],
      ["new", "confirmed"],
      ["confirmed", "preparing"],
      ["preparing", "ready"],
    ] as const) {
      expect(await move(from, to)).toMatchObject({ ok: true })
    }
    // Somebody else looked at an old page.
    expect(await move("new", "confirmed")).toMatchObject({ problem: "changed-meanwhile" })
    await move("ready", "sent", { courier: "Bosta", trackingNumber: "B-77" })
    const sent = { step: "sent", courier: "Bosta", trackingNumber: "B-77" }
    expect(await getOrder(number)).toMatchObject(sent)
    await move("sent", "delivered")
    await move("delivered", "sent")
    expect(await getOrder(number)).toMatchObject(sent)
  })
})

describe("payments", () => {
  const ready = async () => {
    await enterAs(client, "owner")
    const { sizeId } = await addPiece(client)
    const number = numberOf(await placeOrder(newOrder(sizeId)))
    return { number, id: (await getOrder(number))?.id ?? "" }
  }

  it("never add up to more than the order costs", async () => {
    const { number, id } = await ready()
    expect(await pay(id, 560_01)).toMatchObject({ problem: "payment-too-high" })
    const results = await Promise.all([1, 2, 3, 4].map(() => pay(id, 280_00)))
    expect(results.filter(({ ok }) => ok)).toHaveLength(2)
    expect(await getOrder(number)).toMatchObject({ paid: 560_00, total: 560_00 })
  })

  it("write down each transfer once", async () => {
    const { id } = await ready()
    expect(await pay(id, 100_00, { reference: "TX 1" })).toMatchObject({ ok: true })
    expect(await pay(id, 100_00, { reference: "TX 1" })).toMatchObject({ problem: "reference-used" })
    const twice = { requestKey: randomUUID(), reference: "TX 2" }
    await pay(id, 100_00, twice)
    expect(await pay(id, 100_00, twice)).toMatchObject({ ok: true })
    expect(await countOf("payment")).toBe(2)
  })

  it("go back only as far as they came in", async () => {
    const { number, id } = await ready()
    await pay(id, 200_00)
    expect(await pay(id, 200_01, { kind: "back" })).toMatchObject({ problem: "refund-too-high" })
    await pay(id, 50_00, { kind: "back" })
    expect((await getOrder(number))?.paid).toBe(150_00)
    const first = (await getOrder(number))?.payments[0]?.id ?? ""
    expect(await undoPayment({ id: first })).toMatchObject({ problem: "refund-too-high" })
  })

  it("are crossed out by an owner, and stay in the list", async () => {
    const { number, id } = await ready()
    await pay(id, 200_00, { reference: "TX 9" })
    const paymentId = (await getOrder(number))?.payments[0]?.id ?? ""
    await enterAs(client, "staff")
    expect(await undoPayment({ id: paymentId })).toMatchObject({ problem: "forbidden" })
    await enterAs(client, "owner", "second")
    expect(await undoPayment({ id: paymentId })).toMatchObject({ ok: true })
    const order = await getOrder(number)
    expect(order?.paid).toBe(0)
    expect(order?.payments).toMatchObject([{ amount: 200_00, undoneAt: expect.any(Date) }])
    // The number of the transfer is free again.
    expect(await pay(id, 200_00, { reference: "TX 9" })).toMatchObject({ ok: true })
  })
})

describe("a returned order", () => {
  it("leaves the list of money to give back when an owner keeps the rest", async () => {
    await enterAs(client, "owner")
    const { sizeId } = await addPiece(client)
    const number = numberOf(await placeOrder(newOrder(sizeId, { step: "delivered" })))
    const id = (await getOrder(number))?.id ?? ""
    await pay(id, 560_00)
    const keep = (rest: number) => keepRest({ id, rest })
    expect(await keep(560_00)).toMatchObject({ problem: "changed-meanwhile" })
    await moveOrder({
      id,
      from: "delivered",
      to: "returned",
      reason: "Damaged",
      courier: "",
      trackingNumber: "",
    })
    await pay(id, 500_00, { kind: "back" })
    const waiting = async () => (await getOverview({})).today.giveBack
    expect([await waiting(), (await getOrders({ group: "to-give-back" })).count]).toEqual([1, 1])

    await enterAs(client, "staff")
    expect(await keep(60_00)).toMatchObject({ problem: "forbidden" })
    await enterAs(client, "owner", "second")
    expect(await keep(50_00)).toMatchObject({ problem: "changed-meanwhile" })
    expect(await keep(60_00)).toMatchObject({ ok: true })
    expect([await waiting(), (await getOrders({ group: "to-give-back" })).count]).toEqual([0, 0])
    const order = await getOrder(number)
    expect(order).toMatchObject({ keepsRest: true, paid: 60_00 })
    expect(order?.events[0]).toMatchObject({ kind: "rest-kept", note: "6000" })
  })
})

describe("the list", () => {
  it("finds orders by name, number, phone, state and place", async () => {
    await enterAs(client, "owner")
    const { sizeId } = await addPiece(client)
    const contact = { name: "مريم 100%", phone: "+49 30 1234567", address: "", note: "" }
    const first = numberOf(await placeOrder(newOrder(sizeId, { dueOn: "2026-12-24" })))
    const second = numberOf(
      await placeOrder(newOrder(sizeId, { contact, country: "DE", currency: "USD", step: "delivered" })),
    )
    const found = async (choices: Record<string, string>) =>
      (await getOrders(choices)).rows.map(({ number }) => number)

    expect((await found({})).toSorted()).toEqual([first, second].toSorted())
    expect(await found({ q: "sar" })).toEqual([first])
    expect(await found({ q: "0100 123" })).toEqual([first])
    expect(await found({ q: `${second.slice(0, 4)} ${second.slice(4)}` })).toEqual([second])
    expect(await found({ q: "100%" })).toEqual([second])
    expect(await found({ q: "%" })).toEqual([second])
    expect(await found({ group: "late" })).toEqual([first])
    expect(await found({ group: "open" })).toEqual([first])
    expect(await found({ group: "to-collect" })).toHaveLength(2)
    expect(await found({ group: "sale" })).toHaveLength(2)
    expect(await found({ q: "٠١٠٠ ١٢٣" })).toEqual([first])
    expect(await found({ place: "EG-none" })).toEqual([])
    expect(await found({ place: "DE" })).toEqual([second])
    expect(await found({ place: "EG-GZ" })).toEqual([first])
    expect(await found({ category: "pharaonic", from: "2026-12-20", to: "2026-12-20" })).toHaveLength(2)
    expect(await found({ from: "2026-12-21", to: "2026-12-30" })).toEqual([])
    expect((await getOrders({})).totals).toEqual([
      { currency: "EGP", count: 1, total: 560_00 },
      { currency: "USD", count: 1, total: 560_00 },
    ])
  })

  it("leads from a place without a governorate to its orders", async () => {
    await enterAs(client, "owner")
    const { sizeId } = await addPiece(client)
    await placeOrder(newOrder(sizeId))
    const number = numberOf(await placeOrder(newOrder(sizeId, { region: null })))
    expect((await getOrders({ place: "EG-none" })).rows).toMatchObject([{ number, lines: 1 }])
  })

  it("says what all orders together are worth only to owners", async () => {
    await enterAs(client, "owner")
    const { sizeId } = await addPiece(client)
    await placeOrder(newOrder(sizeId))
    expect(await getOrdersFile({})).toHaveLength(1)
    await enterAs(client, "staff")
    const list = await getOrders({})
    expect([list.count, list.canDownload]).toEqual([1, false])
    expect(list.totals).toBeUndefined()
    expect(await getOrdersFile({})).toBeUndefined()
  })
})

it("writes notes, and refuses them for an order that does not exist", async () => {
  await enterAs(client, "owner")
  const { sizeId } = await addPiece(client)
  const number = numberOf(await placeOrder(newOrder(sizeId)))
  await addNote({ id: (await getOrder(number))?.id ?? "", note: "Call after 5" })
  expect((await getOrder(number))?.events[0]).toMatchObject({ kind: "note", note: "Call after 5" })
  expect(await addNote({ id: randomUUID(), note: "x" })).toMatchObject({ problem: "not-found" })
})

it("is closed for strangers", async () => {
  signedIn.visitor = { state: "stranger" }
  expect(await placeOrder(newOrder(randomUUID()))).toEqual({ ok: false, problem: "signed-out" })
  await expect(getOrders({})).rejects.toThrow("NEXT_REDIRECT")
})
