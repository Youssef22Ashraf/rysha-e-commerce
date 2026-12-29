import { MAX_NAME_LENGTH } from "./hieroglyphs"
import type { Papyrus } from "./product"

/** What the browser remembers. Prices are never stored here, so an old cart always shows today's price. */
export interface CartLine {
  readonly slug: string
  readonly size: string
  readonly papyrus: Papyrus
  /** The name to paint in the cartouche of the piece. */
  readonly cartoucheName?: string
  readonly quantity: number
}

export type CartChoice = Omit<CartLine, "quantity">

/** Larger quantities are bulk orders, which get their own quote. */
export const MAX_QUANTITY = 10

const MAX_LINES = 50

export const lineKey = ({ slug, size, papyrus, cartoucheName }: CartChoice): string =>
  [slug, size, papyrus, cartoucheName].join("/")

const allowedQuantity = (quantity: number): number =>
  Math.min(Math.max(Math.trunc(quantity) || 1, 1), MAX_QUANTITY)

export function setQuantity(lines: readonly CartLine[], key: string, quantity: number): CartLine[] {
  return lines.map((line) =>
    lineKey(line) === key ? { ...line, quantity: allowedQuantity(quantity) } : line,
  )
}

/** The same piece with the same choices becomes one line. */
export function addLine(lines: readonly CartLine[], added: CartLine): CartLine[] {
  const key = lineKey(added)
  const existing = lines.find((line) => lineKey(line) === key)
  return existing
    ? setQuantity(lines, key, existing.quantity + added.quantity)
    : [...lines, { ...added, quantity: allowedQuantity(added.quantity) }]
}

export const removeLine = (lines: readonly CartLine[], key: string): CartLine[] =>
  lines.filter((line) => lineKey(line) !== key)

export const countPieces = (lines: readonly CartLine[]): number =>
  lines.reduce((total, { quantity }) => total + quantity, 0)

const isName = (value: unknown): value is string =>
  typeof value === "string" && value.trim() !== "" && value.length <= MAX_NAME_LENGTH

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== "object" || value === null) return false
  const { slug, size, papyrus, cartoucheName, quantity } = value as Record<string, unknown>
  return (
    typeof slug === "string" &&
    typeof size === "string" &&
    (papyrus === "natural" || papyrus === "aged") &&
    (cartoucheName === undefined || isName(cartoucheName)) &&
    typeof quantity === "number"
  )
}

/** Reads a saved cart. Visitors can edit browser storage, so anything that is not a valid line is left out. */
export function parseCart(saved: string | null): CartLine[] {
  if (!saved) return []
  let data: unknown
  try {
    data = JSON.parse(saved)
  } catch {
    return []
  }
  if (!Array.isArray(data)) return []
  return data
    .filter(isCartLine)
    .slice(0, MAX_LINES)
    .reduce<CartLine[]>(
      (lines, { slug, size, papyrus, cartoucheName, quantity }) =>
        addLine(lines, { slug, size, papyrus, cartoucheName, quantity }),
      [],
    )
}
