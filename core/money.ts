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

const formatters = new Map<string, Intl.NumberFormat>()

export function formatMoney({ amount, currency }: Money, locale = "en-US"): string {
  const key = `${locale} ${currency}`
  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { style: "currency", currency })
    formatters.set(key, formatter)
  }
  return formatter.format(amount / 100)
}
