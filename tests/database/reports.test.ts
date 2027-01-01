import { randomUUID } from "node:crypto"
import type { Client } from "pg"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { channels, openSteps, paymentMethods } from "@/core/order"
import { dayOf } from "@/core/period"
import { addExpense, undoExpense } from "@/features/dashboard/money/actions"
import { getMoney, getMoneyFile } from "@/features/dashboard/money/queries"
import { addPayment, moveOrder, placeOrder, undoPayment } from "@/features/dashboard/orders/actions"
import { getOrder } from "@/features/dashboard/orders/queries"
import { getOverview } from "@/features/dashboard/overview/queries"

import { addPiece, connect, enterAs, newOrder } from "./helpers"

vi.mock("@/server/auth/visitor", async () => {
  const { signedIn: now } = await import("./helpers")
  return { currentVisitor: () => Promise.resolve(now.visitor) }
})

let client: Client
beforeAll(async () => {
  client = await connect()
})
afterAll(() => client.end())

/** The same "random" numbers in every run. */
function dice(seed: number) {
  let state = seed
  return (sides: number) => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648
    return Math.floor((state / 2_147_483_648) * sides)
  }
}
const pick = <T>(list: readonly T[], index: number): T => {
  const item = list[index % list.length]
  if (item === undefined) throw new Error("Empty list")
  return item
}
const dayIn2026 = (index: number) => dayOf(new Date(Date.UTC(2026, 5, 1 + index, 12)))

interface RawOrder {
  id: string
  currency: string
  step: string
  channel: string
  day: string
  total: number
  country: string
  region: string | null
}
interface RawLine {
  order_id: string
  category_id: string
  piece_id: string | null
  quantity: number
  total: number
}
interface RawPayment {
  order_id: string
  kind: string
  method: string
  amount: number
  paid_on: string
  undone: boolean
}

/** Many orders of all kinds, made through the same doors that people use. */
async function fillTheShop() {
  const roll = dice(824)
  await enterAs(client, "owner")
  const sizes = [
    await addPiece(client, { slug: "eye", category: "pharaonic" }),
    await addPiece(client, { slug: "basmala", category: "islamic" }),
    await addPiece(client, { slug: "name", category: "names" }),
  ]
  for (let index = 0; index < 90; index++) {
    const line = () => ({
      ...newOrder("").lines[0],
      sizeId: pick(sizes, roll(3)).sizeId,
      quantity: 1 + roll(4),
      unitPrice: (1 + roll(40)) * 25_00,
    })
    const isAbroad = roll(4) === 0
    const result = await placeOrder(
      newOrder("", {
        placedOn: dayIn2026(roll(200)),
        currency: isAbroad ? "USD" : "EGP",
        country: isAbroad ? pick(["DE", "JP", "US"], roll(3)) : "EG",
        region: isAbroad ? null : pick(["C", "GZ", "ALX"] as const, roll(3)),
        channel: pick(channels, roll(channels.length)),
        lines: Array.from({ length: 1 + roll(3) }, line),
        deliveryFee: roll(3) * 40_00,
        step: pick([...openSteps, "delivered", "delivered", "delivered"] as const, roll(9)),
      }),
    )
    if (!result.ok) throw new Error(`${result.problem} ${result.fields?.join()}`)
    const order = await getOrder(result.answer.number)
    if (!order) throw new Error("No order")
    const pay = async (amount: number, kind: "in" | "back" = "in") => {
      const paid = await addPayment({
        requestKey: randomUUID(),
        orderId: order.id,
        kind,
        amount,
        method: pick(paymentMethods, roll(paymentMethods.length)),
        paidOn: dayIn2026(roll(200)),
        reference: "",
      })
      if (!paid.ok) throw new Error(paid.problem)
    }
    if (roll(3) > 0) await pay(order.total)
    else if (roll(2) > 0) {
      await pay(Math.floor(order.total / 2))
      await pay(10_00)
      await pay(5_00, "back")
    }
    const last = (await getOrder(order.number))?.payments.at(-1)
    if (roll(8) === 0 && last?.kind === "in") await undoPayment({ id: last.id })
    if (roll(7) === 0) {
      const to = order.step === "delivered" ? "returned" : "cancelled"
      const moved = await moveOrder({
        id: order.id,
        from: order.step,
        to,
        reason: "Test",
        courier: "",
        trackingNumber: "",
      })
      if (!moved.ok && moved.problem !== "step-not-possible") throw new Error(moved.problem)
    }
  }
}

const sum = (numbers: readonly number[]) => numbers.reduce((total, one) => total + one, 0)

async function rawRows() {
  const orders = await client.query<RawOrder>(
    `SELECT id, currency, step, channel, country, region, total,
            to_char(placed_at AT TIME ZONE 'Africa/Cairo', 'YYYY-MM-DD') AS day FROM orders`,
  )
  const lines = await client.query<RawLine>("SELECT * FROM order_line")
  const payments = await client.query<RawPayment>(
    `SELECT order_id, kind, method, amount, to_char(paid_on, 'YYYY-MM-DD') AS paid_on, undone_at IS NOT NULL AS undone
     FROM payment`,
  )
  return { orders: orders.rows, lines: lines.rows, payments: payments.rows }
}

const signed = ({ kind, amount }: RawPayment) => (kind === "in" ? amount : -amount)

describe("the numbers of the overview", () => {
  it("are the same when somebody adds them up by hand", { timeout: 60_000 }, async () => {
    await fillTheShop()
    const raw = await rawRows()
    expect(raw.orders.length).toBe(90)

    for (const currency of ["EGP", "USD"] as const) {
      for (const [from, to] of [
        ["2026-06-01", "2026-12-31"],
        ["2026-07-10", "2026-08-09"],
        ["2026-09-01", "2026-09-07"],
      ] as const) {
        const { report, filter } = await getOverview({ currency, from, to })
        const isIn = (day: string) => day >= from && day <= to
        const sold = raw.orders.filter(
          (order) =>
            order.currency === currency && isIn(order.day) && !["cancelled", "returned"].includes(order.step),
        )
        const soldLines = raw.lines.filter((line) => sold.some(({ id }) => id === line.order_id))
        const sales = sum(soldLines.map(({ total }) => total))
        expect(report.totals).toEqual({
          sales,
          orders: sold.length,
          pieces: sum(soldLines.map(({ quantity }) => quantity)),
        })
        // Each chart shows the same money, only divided in another way.
        expect(sum(report.sales)).toBe(sales)
        expect(sum(report.orderCounts)).toBe(sold.length)
        expect(sum(report.categories.map(({ total }) => total))).toBe(sales)
        expect(sum(report.categories.flatMap(({ parts }) => parts))).toBe(sales)
        expect(sum(report.byChannel.map(({ amount }) => amount))).toBe(sales)
        expect(sum(report.byPlace.map(({ amount }) => amount))).toBe(sales)
        expect(sum(report.bestPieces.map(({ amount }) => amount))).toBe(sales)
        for (const { channel, amount, orders } of report.byChannel) {
          const mine = sold.filter((order) => order.channel === channel)
          expect([orders, amount]).toEqual([
            mine.length,
            sum(
              soldLines
                .filter((line) => mine.some(({ id }) => id === line.order_id))
                .map(({ total }) => total),
            ),
          ])
        }
        report.parts.forEach((part, index) => {
          const ids = sold.filter(({ day }) => day >= part.from && day <= part.to).map(({ id }) => id)
          expect(report.orderCounts[index]).toBe(ids.length)
          expect(report.sales[index]).toBe(
            sum(soldLines.filter((line) => ids.includes(line.order_id)).map(({ total }) => total)),
          )
        })

        const currencyOf = (id: string) => raw.orders.find((order) => order.id === id)?.currency
        const counted = raw.payments.filter(
          (payment) => !payment.undone && currencyOf(payment.order_id) === currency,
        )
        expect(report.received.total).toBe(sum(counted.filter(({ paid_on }) => isIn(paid_on)).map(signed)))
        const { before } = filter
        // The first period has nothing to be compared with, because the shop was not open before it.
        expect(before === undefined).toBe(from === "2026-06-01")
        expect(report.received.before).toBe(
          before &&
            sum(counted.filter(({ paid_on }) => paid_on >= before.from && paid_on <= before.to).map(signed)),
        )

        const open = raw.orders
          .filter((order) => order.currency === currency && !["cancelled", "returned"].includes(order.step))
          .map(({ id, total }) => total - sum(counted.filter(({ order_id }) => order_id === id).map(signed)))
          .filter((amount) => amount > 0)
        expect(report.open).toEqual({ amount: sum(open), orders: open.length })

        const money = await getMoney({ currency, from, to })
        expect(money.report.totals.received).toBe(report.received.total)
        expect(sum(money.report.byMethod.map(({ amount }) => amount))).toBe(report.received.total)
        expect(sum(money.report.received)).toBe(report.received.total)
      }
    }

    const islamic = await getOverview({ category: "islamic", from: "2026-06-01", to: "2026-12-31" })
    const everything = await getOverview({ from: "2026-06-01", to: "2026-12-31" })
    expect(islamic.report.totals.sales).toBe(
      everything.report.categories.find(({ slug }) => slug === "islamic")?.total,
    )
    expect(islamic.report.categories.map(({ slug }) => slug)).toEqual(["islamic"])
  })

  it("put an order of the night into the day of Cairo", async () => {
    await enterAs(client, "owner")
    const { sizeId } = await addPiece(client)
    await placeOrder(newOrder(sizeId))
    // Half past eleven in the evening in London is already the next year in Cairo.
    await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE")
    await client.query("UPDATE orders SET placed_at = '2026-12-31T22:30:00Z'")
    await client.query("COMMIT")
    const { report } = await getOverview({ from: "2027-01-01", to: "2027-01-01" })
    expect(report.totals.orders).toBe(1)
  })

  it("go below zero on a day with more money given back than received", async () => {
    await enterAs(client, "owner")
    const { sizeId } = await addPiece(client)
    const result = await placeOrder(newOrder(sizeId))
    const order = await getOrder(result.ok ? result.answer.number : "")
    for (const [kind, amount, paidOn] of [
      ["in", 500_00, "2026-12-21"],
      ["back", 200_00, "2026-12-22"],
    ] as const) {
      await addPayment({
        requestKey: randomUUID(),
        orderId: order?.id ?? "",
        kind,
        amount,
        method: "cash",
        paidOn,
        reference: "",
      })
    }
    const { report } = await getMoney({ from: "2026-12-20", to: "2026-12-23" })
    expect(report.received).toEqual([0, 500_00, -200_00, 0])
  })

  it("show an empty shop without an error", async () => {
    await enterAs(client, "owner")
    const { report, today, filter } = await getOverview({})
    expect(report.totals).toEqual({ sales: 0, pieces: 0, orders: 0 })
    expect(today).toMatchObject({ late: 0, giveBack: 0, unpaid: 0, runningOut: [] })
    expect(filter.currency).toBe("EGP")
  })
})

describe("expenses", () => {
  const spend = (changes: Record<string, unknown> = {}) =>
    addExpense({
      requestKey: randomUUID(),
      spentOn: "2026-12-20",
      kind: "materials",
      amount: 300_00,
      currency: "EGP",
      note: "",
      ...changes,
    })

  it("count once, and not any more when they are crossed out", async () => {
    await enterAs(client, "owner")
    const twice = { requestKey: randomUUID() }
    await spend(twice)
    expect(await spend(twice)).toMatchObject({ ok: true })
    await spend({ kind: "delivery", amount: 50_00 })
    await spend({ currency: "USD", amount: 999_00 })
    const question = { currency: "EGP", from: "2026-12-01", to: "2026-12-31" }
    const before = await getMoney(question)
    expect(before.report.totals.spent).toBe(350_00)
    expect(before.report.byKind).toEqual([
      { kind: "materials", amount: 300_00 },
      { kind: "delivery", amount: 50_00 },
    ])
    const id = before.report.entries.find(({ what }) => what === "materials")?.id ?? ""
    expect(await undoExpense({ id })).toMatchObject({ ok: true })
    expect(await undoExpense({ id })).toMatchObject({ problem: "changed-meanwhile" })
    const after = await getMoney(question)
    expect(after.report.totals.spent).toBe(50_00)
    expect(after.report.entries.filter(({ isUndone }) => isUndone)).toHaveLength(1)
  })

  it("are only for owners", async () => {
    await enterAs(client, "staff")
    expect(await spend()).toMatchObject({ problem: "forbidden" })
    await expect(getMoney({})).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404")
    await expect(getOverview({})).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404")
    expect(await getMoneyFile({})).toBeUndefined()
  })
})
