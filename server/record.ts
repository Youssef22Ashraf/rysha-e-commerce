import "server-only"

import type { OrderStep } from "@/core/order"

import type { Transaction } from "./gate"
import { auditLog, orderEvent, type eventKinds } from "./db/schema"

type Value = string | number | boolean | null

/** A change of people, pieces, stock or expenses. Names, phones and addresses of customers never go in here. */
export interface Change {
  readonly action: string
  readonly id: string
  /** What the thing is called. */
  readonly subject: string
  readonly before?: Readonly<Record<string, Value>>
  readonly after?: Readonly<Record<string, Value>>
}

export interface OrderNews {
  readonly orderId: string
  readonly kind: (typeof eventKinds)[number]
  readonly step?: OrderStep
  readonly note?: string | null
}

export async function addToHistory(tx: Transaction, actorId: string, change: Change): Promise<void> {
  const { action, id: subjectId, subject, before, after } = change
  await tx
    .insert(auditLog)
    .values({ source: "dashboard", actorId, action, subjectId, subject, before, after })
}

export async function addToOrder(tx: Transaction, actorId: string, news: OrderNews): Promise<void> {
  await tx.insert(orderEvent).values({ actorId, ...news })
}
