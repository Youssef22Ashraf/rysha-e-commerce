import { translated, type Locale } from "@/core/locale"
import type { Currency } from "@/core/money"
import { isWholeMonth, timeZone, type Day, type Period, type Unit } from "@/core/period"

/*
 * Server Components write dates and numbers, and give them to the browser as finished texts. Browsers do not all write
 * them in the same way, and then the page would change while it opens.
 */

/** Arabic words with the digits 0 to 9, as everywhere in the shop. */
const languageTag = { en: "en-GB", ar: "ar-EG-u-nu-latn" } as const

const atNoon = (day: Day) => new Date(`${day}T12:00:00Z`)

const dayFormat = (options: Intl.DateTimeFormatOptions) =>
  translated({
    en: new Intl.DateTimeFormat(languageTag.en, { timeZone: "UTC", ...options }),
    ar: new Intl.DateTimeFormat(languageTag.ar, { timeZone: "UTC", ...options }),
  })

const shortDay = dayFormat({ day: "numeric", month: "short" })
const fullDay = dayFormat({ day: "numeric", month: "short", year: "numeric" })
const month = dayFormat({ month: "short" })
const shortMonthAndYear = dayFormat({ month: "short", year: "numeric" })
const monthAndYear = dayFormat({ month: "long", year: "numeric" })
const weekday = dayFormat({ weekday: "long", day: "numeric", month: "long" })

const moment = translated({
  en: new Intl.DateTimeFormat(languageTag.en, { timeZone, dateStyle: "medium", timeStyle: "short" }),
  // The short Arabic date has only numbers, and then nobody knows which one is the month.
  ar: new Intl.DateTimeFormat(languageTag.ar, {
    timeZone,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }),
})

/** 5 Jan 2027 */
export const formatDay = (day: Day, locale: Locale): string => fullDay[locale].format(atNoon(day))

/** 5 Jan 2027, 14:30 */
export const formatMoment = (date: Date, locale: Locale): string => moment[locale].format(date)

/** 1 to 31 Jan 2027 */
export const formatPeriod = ({ from, to }: Period, locale: Locale): string =>
  from === to ? fullDay[locale].format(atNoon(from)) : fullDay[locale].formatRange(atNoon(from), atNoon(to))

const under = { day: shortDay, week: shortDay, month, "long-month": shortMonthAndYear } as const

/** Under a column of a chart: 5 Jan for days and weeks, Jan for months, and Jan 2027 when there are many of them. */
export const formatPart = ({ from }: Period, unit: Unit | "long-month", locale: Locale): string =>
  under[unit][locale].format(atNoon(from))

/** In the box over a chart, with everything: Tuesday 5 January, 5 to 11 Jan 2027, January 2027. A month that has only
 * begun shows its days, so nobody compares it with a whole one. */
export function formatPartInFull(part: Period, unit: Unit, locale: Locale): string {
  if (unit === "day") return weekday[locale].format(atNoon(part.from))
  return unit === "month" && isWholeMonth(part)
    ? monthAndYear[locale].format(atNoon(part.from))
    : formatPeriod(part, locale)
}

const count = translated({
  en: new Intl.NumberFormat(languageTag.en),
  ar: new Intl.NumberFormat(languageTag.ar),
})
export const formatCount = (value: number, locale: Locale): string => count[locale].format(value)

const percent = translated({
  en: new Intl.NumberFormat(languageTag.en, { style: "percent" }),
  ar: new Intl.NumberFormat(languageTag.ar, { style: "percent" }),
})
export const formatPercent = (part: number, locale: Locale): string => percent[locale].format(part)

const whole = translated({
  en: new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }),
  ar: new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }),
})
const currencyWord = translated<Record<Currency, (amount: string) => string>>({
  en: { EGP: (amount) => `EGP\u00a0${amount}`, USD: (amount) => `$${amount}` },
  ar: { EGP: (amount) => `${amount}\u00a0جنيه`, USD: (amount) => `${amount}\u00a0دولار` },
})

/** A large number without cents, for the overview: EGP 12,340. Lists and orders show every piastre. */
export function formatWhole(amount: number, currency: Currency, locale: Locale): string {
  const written = whole[locale].format(Math.round(Math.abs(amount) / 100))
  const withCurrency = currencyWord[locale][currency](written)
  // The sign stands before the number in both languages.
  return amount < 0 && written !== "0" ? `\u2066-\u2069${withCurrency}` : withCurrency
}

const thousand = translated({ en: "K", ar: "\u00a0ألف" })
const million = translated({ en: "M", ar: "\u00a0مليون" })

/** Beside the lines of a chart: 500, 12K, 1.5M. */
export function formatTick(value: number, locale: Locale): string {
  const short = (size: number) => String(Number((value / size).toFixed(2)))
  if (value < 0) return `\u2066-\u2069${formatTick(-value, locale)}`
  if (value >= 1_000_000) return `${short(1_000_000)}${million[locale]}`
  if (value >= 10_000) return `${short(1000)}${thousand[locale]}`
  return whole[locale].format(value)
}

const country = translated({
  en: new Intl.DisplayNames("en", { type: "region" }),
  ar: new Intl.DisplayNames("ar", { type: "region" }),
})
export const countryName = (code: string, locale: Locale): string => country[locale].of(code) ?? code
