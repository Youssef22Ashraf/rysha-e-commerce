import { channels, orderSteps, type Channel } from "@/core/order"
import type { OrderFilter, OrderGroup } from "@/core/order-filter"
import {
  FIRST_DAY,
  isDay,
  isPeriodName,
  periodBefore,
  periodOf,
  unitFor,
  type Day,
  type Period,
  type PeriodName,
} from "@/core/period"
import { isCountry, NO_GOVERNORATE } from "@/core/places"
import { westernDigits } from "@/core/typed-number"
import type { PageAddress } from "@/lib/pages"

/** What stands behind the question mark of an address. Anybody can type anything there. */
export type Choices = Readonly<Record<string, string | string[] | undefined>>

export const currencies = ["EGP", "USD"] as const
export type ShopCurrency = (typeof currencies)[number]

const one = (value: string | string[] | undefined): string | undefined =>
  (Array.isArray(value) ? value[0] : value)?.trim() || undefined

const oneOf = <T extends string>(list: readonly T[], value: string | undefined): T | undefined =>
  list.find((item) => item === value)

const isCurrency = (value: string | undefined) => oneOf(currencies, value)

/** Days that somebody chose, in the right order, and never outside the time in which something can have happened. */
function ownPeriod(choices: Choices, last: Day): Period | undefined {
  const typed = [one(choices.from), one(choices.to)]
  const [from, to] = typed.filter((day) => day !== undefined && isDay(day)).toSorted()
  if (!from || !to || from > last || to < FIRST_DAY) return undefined
  return { from: from < FIRST_DAY ? FIRST_DAY : from, to: to > last ? last : to }
}

interface Limits {
  readonly today: Day
  /** The day of the first order, or of the first money. */
  readonly first: Day
  /** The most used currency comes first. */
  readonly currencies: readonly ShopCurrency[]
}

/** The choices above the charts. Everything on the page follows them. */
export function reportFilter(choices: Choices, { today, first, currencies: used }: Limits) {
  const own = ownPeriod(choices, today)
  const typed = one(choices.period)
  const name: PeriodName = isPeriodName(typed) ? typed : "days30"
  const period = own ?? periodOf(name, today, first)
  const before = periodBefore(period, own ? undefined : name)
  return {
    /** Undefined when somebody chose the days. */
    name: own ? undefined : name,
    period,
    /** Only when the shop was open all that time. Otherwise every number would look like a miracle. */
    before: before && before.from >= first ? before : undefined,
    unit: unitFor(period),
    /** The day is not over, so "90% less than yesterday" would only frighten people. */
    isOnlyToday: period.from === today,
    currency: isCurrency(one(choices.currency)) ?? used[0] ?? "EGP",
    category: one(choices.category),
  }
}

export type ReportFilter = ReturnType<typeof reportFilter>

const groups = [
  ...orderSteps,
  "sale",
  "open",
  "late",
  "to-collect",
  "delivered-unpaid",
  "to-give-back",
] as const satisfies OrderGroup[]
export const orderGroups: readonly OrderGroup[] = groups

const isPlace = (place: string) =>
  place === NO_GOVERNORATE || (/^[A-Z]{2}(-[A-Z]{1,3})?$/.test(place) && isCountry(place.slice(0, 2)))

/** The page of a long list, the first one when somebody typed nonsense. */
export function pageNumber(choices: Choices): number {
  const page = Number(one(choices.page) ?? "1")
  return Number.isInteger(page) && page >= 1 && page <= 10_000 ? page : 1
}

/** The choices above the list of orders. `category` is the short name of a category, such as islamic. */
export function orderFilter(
  choices: Choices,
  categories: readonly { readonly id: string; readonly slug: string }[],
): OrderFilter {
  const place = one(choices.place)
  const category = one(choices.category)
  return {
    words: westernDigits(one(choices.q) ?? "").slice(0, 80) || undefined,
    group: oneOf(groups, one(choices.group)),
    channel: oneOf(channels, one(choices.channel)),
    currency: isCurrency(one(choices.currency)),
    categoryId: categories.find(({ slug }) => slug === category)?.id,
    place: place && isPlace(place) ? place : undefined,
    period: ownPeriod(choices, "2099-12-31"),
    page: pageNumber(choices),
  }
}

interface OrderLink {
  readonly group?: OrderGroup
  readonly channel?: Channel
  readonly currency?: ShopCurrency
  readonly category?: string
  readonly place?: string
  readonly period?: Period
}

/** From a number in a chart to the orders behind it. */
export function ordersPage({ period, ...choices }: OrderLink): PageAddress {
  const all = { ...choices, ...period }
  const written = new URLSearchParams(
    Object.entries(all).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  )
  return written.size > 0 ? `/dashboard/orders?${written}` : "/dashboard/orders"
}
