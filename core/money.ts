import { translated, type Locale } from "./locale"

export type Currency = "USD" | "EGP"

/** An amount in the smallest unit of its currency: cents for USD, piastres for EGP. */
export interface Money {
  readonly amount: number
  readonly currency: Currency
}

export function money(amount: number, currency: Currency): Money {
  if (!Number.isSafeInteger(amount)) {
    throw new RangeError(`Money needs a whole number of cents or piastres, but got ${amount}`)
  }
  return { amount, currency }
}

export const usd = (cents: number): Money => money(cents, "USD")

export function add(a: Money, b: Money): Money {
  if (a.currency !== b.currency) {
    throw new TypeError(`Cannot add ${b.currency} to ${a.currency}`)
  }
  return money(a.amount + b.amount, a.currency)
}

/** Below zero when `a` is the smaller amount, like the result a sort expects. */
export function compare(a: Money, b: Money): number {
  if (a.currency !== b.currency) {
    throw new TypeError(`Cannot compare ${b.currency} with ${a.currency}`)
  }
  return a.amount - b.amount
}

export const multiply = (value: Money, times: number): Money => money(value.amount * times, value.currency)

/** The amount as search engines and payment providers expect it, such as "49.99". */
export const toDecimal = ({ amount }: Money): string => (amount / 100).toFixed(2)

const digits = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Browsers do not agree on how to write an amount in Arabic, so the shop decides. The spaces never break a line. */
const written = translated<Record<Currency, (number: string) => string>>({
  en: { USD: (number) => `$${number}`, EGP: (number) => `EGP\u00a0${number}` },
  ar: { USD: (number) => `${number}\u00a0دولار`, EGP: (number) => `${number}\u00a0جنيه` },
})

export const formatMoney = ({ amount, currency }: Money, locale: Locale): string =>
  written[locale][currency](digits.format(amount / 100))
