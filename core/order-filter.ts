import type { Channel, OrderStep } from "./order"
import type { Period } from "./period"

/** A step, or orders that need something: work, money from the customer, or money for the customer. */
export type OrderGroup = OrderStep | "open" | "late" | "to-collect" | "delivered-unpaid" | "to-give-back"

/** What the list of orders shows. Every chart leads to the list with the same choices. */
export interface OrderFilter {
  /** Part of a number, a name or a phone. */
  readonly words?: string
  readonly group?: OrderGroup
  readonly categoryId?: string
  readonly channel?: Channel
  readonly currency?: "EGP" | "USD"
  /** A country, such as DE, or a governorate, such as EG-GZ. */
  readonly place?: string
  readonly period?: Period
  readonly page: number
}
