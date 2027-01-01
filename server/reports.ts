import "server-only"

import { and, asc, desc, eq, inArray, isNotNull, sql } from "drizzle-orm"

import { lostSteps, openSteps } from "@/core/order"
import { dayOf, partsOf, sumParts, type Day, type Period, type Unit } from "@/core/period"
import { RUNNING_OUT } from "@/core/stock"

import { expense, orderLine, orders, payment, piece, pieceSize, shopState } from "./db/schema"
import type { Reader } from "./gate"
import { openMoney, receivedByDay } from "./money"
import { listCategories } from "./pieces"
import { countAll, isPlacedIn, isSale, paidFor, placedOn, sumOf } from "./sql"

type Currency = "EGP" | "USD"

/** Every page says so when the orders and the money in this database are invented. */
export async function isExample({ tx }: Reader): Promise<boolean> {
  const [state] = await tx.select({ isExample: shopState.isExample }).from(shopState)
  return state?.isExample ?? false
}

/** What the filters need before they can show anything: the first day, and the currencies that were used. */
export async function reportLimits({ tx }: Reader) {
  const day = (column: typeof payment.paidOn | typeof expense.spentOn) => sql`min(${column})::text`
  const [firstOrder] = await tx.select({ day: sql`min(${placedOn})::text` }).from(orders)
  const [firstPayment] = await tx.select({ day: day(payment.paidOn) }).from(payment)
  const [firstExpense] = await tx.select({ day: day(expense.spentOn) }).from(expense)
  const days = [firstOrder, firstPayment, firstExpense]
    .map((row) => row?.day)
    .filter((found): found is Day => typeof found === "string")
  const byOrders = await tx
    .select({ currency: orders.currency, count: countAll })
    .from(orders)
    .groupBy(orders.currency)
    .orderBy(desc(countAll))
  const byExpenses = await tx.selectDistinct({ currency: expense.currency }).from(expense)
  const used = new Set([...byOrders, ...byExpenses].map(({ currency }) => currency))
  return { first: days.toSorted((a, b) => a.localeCompare(b))[0] ?? dayOf(new Date()), currencies: [...used] }
}

export interface ReportQuestion {
  readonly currency: Currency
  readonly period: Period
  readonly before: Period | undefined
  readonly unit: Unit
  readonly categoryId: string | undefined
}

const sum = (numbers: readonly number[]) => numbers.reduce((total, one) => total + one, 0)

/**
 * The numbers of the overview. A sale is the price of the pieces without the delivery fee, and it counts on the day of
 * the order. Orders that were cancelled or came back do not count.
 */
export async function overview(reader: Reader, question: ReportQuestion) {
  const { tx } = reader
  const { currency, period, before, unit, categoryId } = question
  const sales = (when: Period) =>
    and(
      eq(orders.currency, currency),
      isSale,
      isPlacedIn(when),
      categoryId ? eq(orderLine.categoryId, categoryId) : undefined,
    )
  const amount = sumOf(sql`${orderLine.total}`)
  const pieces = sumOf(sql`${orderLine.quantity}`)
  const orderCount = sql`count(distinct ${orders.id})::int`.mapWith(Number)

  const salesByDay = async (when: Period) =>
    await tx
      .select({
        day: sql`${placedOn}::text`.mapWith(String),
        categoryId: orderLine.categoryId,
        amount,
        pieces,
      })
      .from(orders)
      .innerJoin(orderLine, eq(orderLine.orderId, orders.id))
      .where(sales(when))
      .groupBy(placedOn, orderLine.categoryId)
  const ordersByDay = async (when: Period) =>
    await tx
      .select({ day: sql`${placedOn}::text`.mapWith(String), amount: orderCount })
      .from(orders)
      .innerJoin(orderLine, eq(orderLine.orderId, orders.id))
      .where(sales(when))
      .groupBy(placedOn)

  const now = await salesByDay(period)
  const earlier = before ? await salesByDay(before) : []
  const countNow = await ordersByDay(period)
  const countEarlier = before ? await ordersByDay(before) : []
  const categories = await listCategories(reader)

  const bestPieces = await tx
    .select({
      pieceId: orderLine.pieceId,
      titleEn: sql`max(coalesce(${piece.nameEn}, ''))`.mapWith(String),
      titleAr: sql`max(coalesce(${piece.nameAr}, ''))`.mapWith(String),
      amount,
      pieces,
    })
    .from(orders)
    .innerJoin(orderLine, eq(orderLine.orderId, orders.id))
    .leftJoin(piece, eq(piece.id, orderLine.pieceId))
    .where(sales(period))
    .groupBy(orderLine.pieceId)
    .orderBy(desc(amount))
    .limit(8)
  const byChannel = await tx
    .select({ channel: orders.channel, amount, orders: orderCount })
    .from(orders)
    .innerJoin(orderLine, eq(orderLine.orderId, orders.id))
    .where(sales(period))
    .groupBy(orders.channel)
    .orderBy(desc(amount))
  const byPlace = await tx
    .select({ country: orders.country, region: orders.region, amount, orders: orderCount })
    .from(orders)
    .innerJoin(orderLine, eq(orderLine.orderId, orders.id))
    .where(sales(period))
    .groupBy(orders.country, orders.region)
    .orderBy(desc(amount))

  const parts = partsOf(period, unit)
  const partsBefore = before ? partsOf(before, unit) : undefined
  const totals = (
    days: readonly { amount: number; pieces: number }[],
    counts: readonly { amount: number }[],
  ) => ({
    sales: sum(days.map((day) => day.amount)),
    pieces: sum(days.map((day) => day.pieces)),
    orders: sum(counts.map((day) => day.amount)),
  })
  const received = await receivedByDay(reader, currency, period)
  const receivedBefore = before ? await receivedByDay(reader, currency, before) : undefined
  return {
    parts,
    partsBefore,
    sales: sumParts(parts, now),
    salesBefore: partsBefore && sumParts(partsBefore, earlier),
    orderCounts: sumParts(parts, countNow),
    pieceCounts: sumParts(
      parts,
      now.map(({ day, pieces }) => ({ day, amount: pieces })),
    ),
    totals: totals(now, countNow),
    totalsBefore: before && totals(earlier, countEarlier),
    received: {
      parts: sumParts(parts, received),
      total: sum(received.map((day) => day.amount)),
      before: receivedBefore && sum(receivedBefore.map((day) => day.amount)),
    },
    open: await openMoney(reader, currency),
    categories: categories
      .map((category) => {
        const days = now.filter((day) => day.categoryId === category.id)
        const { sales: total, pieces: count } = totals(days, [])
        return { ...category, total, pieces: count, parts: sumParts(parts, days) }
      })
      .filter(({ total }) => total > 0),
    bestPieces,
    byChannel,
    byPlace,
  }
}

/** What needs somebody now. It does not depend on the filters. */
export async function today({ tx }: Reader) {
  const bySteps = await tx
    .select({ step: orders.step, count: countAll })
    .from(orders)
    .where(inArray(orders.step, [...openSteps]))
    .groupBy(orders.step)
  const [late] = await tx
    .select({ count: countAll })
    .from(orders)
    .where(and(inArray(orders.step, [...openSteps]), sql`${orders.dueOn} < ${dayOf(new Date())}::date`))
  const [giveBack] = await tx
    .select({ count: countAll })
    .from(orders)
    .where(and(inArray(orders.step, [...lostSteps]), eq(orders.keepsRest, false), sql`${paidFor} > 0`))
  const [unpaid] = await tx
    .select({ count: countAll })
    .from(orders)
    .where(and(eq(orders.step, "delivered"), sql`${paidFor} < ${orders.total}`))
  const runningOut = await tx
    .select({
      pieceId: piece.id,
      nameEn: piece.nameEn,
      nameAr: piece.nameAr,
      widthCm: pieceSize.widthCm,
      heightCm: pieceSize.heightCm,
      available: pieceSize.available,
    })
    .from(pieceSize)
    .innerJoin(piece, eq(piece.id, pieceSize.pieceId))
    .where(
      and(
        piece.active,
        pieceSize.active,
        isNotNull(pieceSize.available),
        sql`${pieceSize.available} <= ${RUNNING_OUT}`,
      ),
    )
    .orderBy(asc(pieceSize.available), asc(piece.nameEn))
  return {
    steps: openSteps.map((step) => ({ step, count: bySteps.find((row) => row.step === step)?.count ?? 0 })),
    late: late?.count ?? 0,
    giveBack: giveBack?.count ?? 0,
    unpaid: unpaid?.count ?? 0,
    runningOut,
  }
}
