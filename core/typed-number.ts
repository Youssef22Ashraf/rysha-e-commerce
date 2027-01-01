/** People type numbers with the digits of their keyboard. This gives the digits that computers know. */
export const westernDigits = (typed: string): string =>
  typed
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replaceAll("\u066b", ".")
    .replaceAll("\u066c", ",")

const price = /^(\d{1,7}|\d{1,3}(?:,\d{3}){1,2})(?:\.(\d{1,2}))?$/

/**
 * A typed price in whole cents or piastres, or null when it is not a price. It never goes through a decimal number,
 * because 19.99 * 100 is not 1999 for a computer. "1,50" is refused: it could mean 1.50 or 150.
 */
export function readPrice(typed: string): number | null {
  const [, whole, part = ""] = price.exec(westernDigits(typed).trim()) ?? []
  if (whole === undefined) return null
  return Number(whole.replaceAll(",", "")) * 100 + Number(part.padEnd(2, "0"))
}

/** A typed whole number, or null. */
export function readCount(typed: string): number | null {
  const text = westernDigits(typed).trim()
  return /^\d{1,6}$/.test(text) ? Number(text) : null
}

/** An amount as it stands in a price field: 1999 is "19.99" and 30000 is "300". */
export const priceForField = (amount: number): string =>
  amount % 100 === 0 ? String(amount / 100) : (amount / 100).toFixed(2)
