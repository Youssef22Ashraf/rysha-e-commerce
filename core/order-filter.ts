import type { Channel, OrderStep } from "./order"
import type { Period } from "./period"

/** A step, everything that counts as sold, or orders that need something: work or money. */
export type OrderGroup =
  OrderStep | "sale" | "open" | "late" | "to-collect" | "delivered-unpaid" | "to-give-back"

/** What the list of orders shows. Every chart leads to the list with the same choices. */
export interface OrderFilter {
  /** Part of a number, a name or a phone. */
  readonly words?: string
  readonly group?: OrderGroup
  readonly categoryId?: string
  readonly channel?: Channel
  readonly currency?: "EGP" | "USD"
  /** A country, such as DE, a governorate, such as EG-GZ, or EG-none when nobody wrote the governorate down. */
  readonly place?: string
  readonly period?: Period
  readonly page: number
}
