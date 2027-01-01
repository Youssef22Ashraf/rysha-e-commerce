import "server-only"

import { and, asc, desc, eq, gte, isNull, lte, sql } from "drizzle-orm"

import type { ExpenseKind, PaymentMethod } from "@/core/order"
import { partsOf, sumParts, type Day, type Period, type Unit } from "@/core/period"

import { expense, orderContact, orders, payment } from "./db/schema"
import type { Reader, Work } from "./gate"
import { onlyOne, onlySame } from "./only-one"
import { isPaidIn, isSale, moneyIn, paidFor, sumOf } from "./sql"

type Currency = "EGP" | "USD"

export interface NewExpense {
  readonly requestKey: string
  readonly spentOn: Day
  readonly kind: ExpenseKind
  readonly amount: number
  readonly currency: Currency
  readonly note: string | null
}

export async function addExpense({ tx, person: me, record, nothingNew }: Work, input: NewExpense) {
  const [made] = await tx
    .insert(expense)
    .values({ ...input, createdBy: me.id })
    .onConflictDoNothing({ target: expense.requestKey })
    .returning({ id: expense.id })
  if (!made) {
    const saved = await tx
      .select({
        spentOn: expense.spentOn,
        kind: expense.kind,
        amount: expense.amount,
        currency: expense.currency,
        note: expense.note,
      })
      .from(expense)
      .where(eq(expense.requestKey, input.requestKey))
    onlySame(onlyOne(saved), input)
    nothingNew()
    return
  }
  const { kind, amount, currency, spentOn } = input
  await record({
    action: "expense.new",
    id: made.id,
    subject: kind,
    after: { amount, currency, spentOn },
  })
}

export async function undoExpense({ tx, person: me, record }: Work, { id }: { id: string }) {
  const rows = await tx
    .update(expense)
    .set({ undoneAt: new Date(), undoneBy: me.id })
    .where(and(eq(expense.id, id), isNull(expense.undoneAt)))
    .returning({ kind: expense.kind, amount: expense.amount, currency: expense.currency })
  const { kind, amount, currency } = onlyOne(rows)
  await record({ action: "expense.undo", id, subject: kind, before: { amount, currency } })
}

const isSpentIn = (currency: Currency, { from, to }: Period) =>
  and(
    eq(expense.currency, currency),
    isNull(expense.undoneAt),
    gte(expense.spentOn, from),
    lte(expense.spentOn, to),
  )

const asDay = (column: typeof payment.paidOn | typeof expense.spentOn) => sql`${column}::text`.mapWith(String)

export const receivedByDay = async ({ tx }: Pick<Reader, "tx">, currency: Currency, period: Period) =>
  await tx
    .select({ day: asDay(payment.paidOn), amount: sumOf(moneyIn) })
    .from(payment)
    .innerJoin(orders, eq(orders.id, payment.orderId))
    .where(and(eq(orders.currency, currency), isPaidIn(period)))
    .groupBy(payment.paidOn)

/** Everything that customers still have to pay, for all orders that are a sale. */
export async function openMoney({ tx }: Pick<Reader, "tx">, currency: Currency) {
  const open = tx
    .select({ amount: sql`${orders.total} - ${paidFor}`.mapWith(Number).as("amount") })
    .from(orders)
    .where(and(eq(orders.currency, currency), isSale))
    .as("open")
  const [row] = await tx
    .select({ amount: sumOf(sql`${open.amount}`), orders: sql`count(*)::int`.mapWith(Number) })
    .from(open)
    .where(sql`${open.amount} > 0`)
  return row ?? { amount: 0, orders: 0 }
}

const sum = (numbers: readonly number[]) => numbers.reduce((total, one) => total + one, 0)

/** The page shows these, and the file has all of them. */
export const NEWEST_ENTRIES = 30

export interface MoneyQuestion {
  readonly currency: Currency
  readonly period: Period
  readonly before: Period | undefined
  readonly unit: Unit
}

export async function moneyReport(reader: Reader, { currency, period, before, unit }: MoneyQuestion) {
  const { tx } = reader
  const spentByDay = async (when: Period) =>
    await tx
      .select({ day: asDay(expense.spentOn), amount: sumOf(sql`${expense.amount}`) })
      .from(expense)
      .where(isSpentIn(currency, when))
      .groupBy(expense.spentOn)

  const received = await receivedByDay(reader, currency, period)
  const spent = await spentByDay(period)
  const receivedBefore = before ? await receivedByDay(reader, currency, before) : []
  const spentBefore = before ? await spentByDay(before) : []
  const byMethod = await tx
    .select({ method: payment.method, amount: sumOf(moneyIn) })
    .from(payment)
    .innerJoin(orders, eq(orders.id, payment.orderId))
    .where(and(eq(orders.currency, currency), isPaidIn(period)))
    .groupBy(payment.method)
    .orderBy(desc(sumOf(moneyIn)))
  const byKind = await tx
    .select({ kind: expense.kind, amount: sumOf(sql`${expense.amount}`) })
    .from(expense)
    .where(isSpentIn(currency, period))
    .groupBy(expense.kind)
    .orderBy(desc(sumOf(sql`${expense.amount}`)))

  const parts = partsOf(period, unit)
  return {
    parts,
    received: sumParts(parts, received),
    spent: sumParts(parts, spent),
    totals: {
      received: sum(received.map(({ amount }) => amount)),
      spent: sum(spent.map(({ amount }) => amount)),
      receivedBefore: before ? sum(receivedBefore.map(({ amount }) => amount)) : null,
      spentBefore: before ? sum(spentBefore.map(({ amount }) => amount)) : null,
    },
    open: await openMoney(reader, currency),
    byMethod,
    byKind,
    entries: await listEntries(reader, currency, period, NEWEST_ENTRIES),
  }
}

export interface MoneyEntry {
  readonly id: string
  readonly day: Day
  readonly type: "in" | "back" | "spent"
  /** A way to pay, or a kind of expense. */
  readonly what: PaymentMethod | ExpenseKind
  readonly amount: number
  readonly note: string | null
  readonly orderNumber: string | null
  readonly customer: string | null
  readonly isUndone: boolean
}

/** Every movement of money, the newest first. Crossed out ones stay in the list. */
export async function listEntries(
  { tx }: Reader,
  currency: Currency,
  { from, to }: Period,
  limit: number,
): Promise<readonly MoneyEntry[]> {
  const payments = await tx
    .select({
      id: payment.id,
      day: asDay(payment.paidOn),
      type: payment.kind,
      what: payment.method,
      amount: payment.amount,
      note: payment.reference,
      orderNumber: orders.number,
      customer: orderContact.name,
      isUndone: sql`${payment.undoneAt} is not null`.mapWith(Boolean),
      createdAt: payment.createdAt,
    })
    .from(payment)
    .innerJoin(orders, eq(orders.id, payment.orderId))
    .leftJoin(orderContact, eq(orderContact.orderId, orders.id))
    .where(and(eq(orders.currency, currency), gte(payment.paidOn, from), lte(payment.paidOn, to)))
    .orderBy(desc(payment.paidOn), desc(payment.createdAt), asc(payment.id))
    .limit(limit)
  const expenses = await tx
    .select({
      id: expense.id,
      day: asDay(expense.spentOn),
      what: expense.kind,
      amount: expense.amount,
      note: expense.note,
      isUndone: sql`${expense.undoneAt} is not null`.mapWith(Boolean),
      createdAt: expense.createdAt,
    })
    .from(expense)
    .where(and(eq(expense.currency, currency), gte(expense.spentOn, from), lte(expense.spentOn, to)))
    .orderBy(desc(expense.spentOn), desc(expense.createdAt), asc(expense.id))
    .limit(limit)
  return [
    ...payments,
    ...expenses.map((one) => ({ ...one, type: "spent" as const, orderNumber: null, customer: null })),
  ]
    .toSorted((a, b) => b.day.localeCompare(a.day) || b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit)
}
