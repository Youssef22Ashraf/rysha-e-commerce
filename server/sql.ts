import "server-only"

import { and, eq, gte, isNull, lte, notInArray, sql, type SQL } from "drizzle-orm"

import { lostSteps } from "@/core/order"
import type { Period } from "@/core/period"

import { orders, payment } from "./db/schema"

/** The day of an order in Cairo. */
export const placedOn = sql`(${orders.placedAt} at time zone 'Africa/Cairo')::date`

export const isPlacedIn = ({ from, to }: Period): SQL =>
  sql`${placedOn} between ${from}::date and ${to}::date`

/** An order that is a sale: it was not cancelled and did not come back. */
export const isSale = notInArray(orders.step, [...lostSteps])

/** Adding up can give more than fits into one column, so PostgreSQL answers with a number that JavaScript knows. */
export const sumOf = (amount: SQL | typeof payment.amount) =>
  sql`coalesce(sum(${amount}), 0)::float8`.mapWith(Number)

export const countAll = sql`count(*)::int`.mapWith(Number)

/** Money from the customer, less the money that went back. */
export const moneyIn = sql`case ${payment.kind} when 'in' then ${payment.amount} else -${payment.amount} end`

/**
 * What was paid for the order of the row around it. The table is named in full: in a query of one table Drizzle writes
 * only `id`, and inside these brackets that would be the id of the payment.
 */
export const paidFor = sql`(
  select coalesce(sum(case p.kind when 'in' then p.amount else -p.amount end), 0)::float8
  from payment p where p.order_id = ${orders}.id and p.undone_at is null
)`.mapWith(Number)

export const isPaidIn = ({ from, to }: Period) =>
  and(isNull(payment.undoneAt), gte(payment.paidOn, from), lte(payment.paidOn, to))

export const isOrder = (id: string) => eq(orders.id, id)
