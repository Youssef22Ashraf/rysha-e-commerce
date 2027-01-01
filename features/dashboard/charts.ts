import type { ComponentProps } from "react"

import type { Stat } from "@/components/charts/stats"
import type { TimeChartProps } from "@/components/charts/time-chart"
import { comma, type Locale } from "@/core/locale"
import { changeSince, isWholePart, type Period, type Unit } from "@/core/period"
import { labelEvery, roundTicks } from "@/core/scale"
import {
  formatPart,
  formatPartInFull,
  formatPercent,
  formatPeriod,
  formatTick,
  formatWhole,
} from "@/lib/format"

import type { ShopCurrency } from "./filters"
import { dashboardText } from "./text"

/** The colour of a category, which is the same in every chart. */
export const categoryColour = (colour: number): string => `var(--color-chart-${colour})`

/** For charts that show one thing, so nobody looks for a category in them. */
export const MAIN_COLOUR = "var(--color-chart-main)"

/** What stands under a chart over time, and in its box. */
export const timeTexts = (parts: readonly Period[], unit: Unit, locale: Locale) => ({
  // With more than a year, every name of a month comes twice.
  labels: parts.map((part) =>
    formatPart(part, parts.length > 12 && unit === "month" ? "long-month" : unit, locale),
  ),
  fullLabels: parts.map((part) => formatPartInFull(part, unit, locale)),
  // The Arabic names of the months are longer.
  labelEvery: {
    phone: labelEvery(parts.length, locale === "ar" ? 4 : 5),
    wide: labelEvery(parts.length, locale === "ar" ? 7 : 9),
  },
  isLastShort: parts.slice(-1).some((part) => !isWholePart(part, unit)),
})

/** What the chart shows, and which weeks or months in it are not whole. Otherwise a new month looks like a bad one. */
export function explained(sentence: string, parts: readonly Period[], unit: Unit, locale: Locale): string {
  const short = parts.filter((part) => !isWholePart(part, unit)).map((part) => formatPeriod(part, locale))
  if (unit === "day" || short.length === 0) return sentence
  return `${sentence} ${dashboardText[locale].shorterThan[unit](short.join(comma[locale]))}`
}

/** Lines for whole pounds or dollars. The charts themselves count in piastres or cents. */
export const moneyTicks = (amounts: readonly number[], locale: Locale): TimeChartProps["ticks"] =>
  roundTicks(Math.max(0, ...amounts) / 100, Math.min(0, ...amounts) / 100).map((value) => ({
    value: value * 100,
    text: formatTick(value, locale),
  }))

export const moneyTexts = (amounts: readonly number[], currency: ShopCurrency, locale: Locale) =>
  amounts.map((amount) => formatWhole(amount, currency, locale))

/** The sums of several lists, place by place. */
export const addLists = (lists: readonly (readonly number[])[]): readonly number[] =>
  (lists[0] ?? []).map((_, index) => lists.reduce((sum, list) => sum + (list[index] ?? 0), 0))

interface Comparison {
  readonly now: number
  readonly before: number | null | undefined
  readonly write: (value: number) => string
  /** For spending, more is neither good nor bad. */
  readonly isNeutral?: boolean
  /** The time is not over, so only the number from before is said. */
  readonly isRunning?: boolean
}

/** More or less than before, and what it was. Nothing when there is no time before. */
export function compared(
  { now, before, write, isNeutral, isRunning }: Comparison,
  locale: Locale,
): Pick<ComponentProps<typeof Stat>, "change" | "note"> {
  if (before === null || before === undefined) return {}
  const text = dashboardText[locale]
  const note = text.was(write(before))
  const change = isRunning ? null : changeSince(before, now)
  if (change === null) return { note }
  const direction = now === before ? "same" : now > before ? "up" : "down"
  return {
    note,
    change: {
      direction,
      text: formatPercent(Math.abs(change), locale),
      word: { up: text.more, down: text.less, same: text.same }[direction],
      isGood: isNeutral || direction === "same" ? undefined : direction === "up",
    },
  }
}
