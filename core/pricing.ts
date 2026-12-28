import type { CartLine } from "./cart"
import { add, multiply, usd, type Money } from "./money"
import type { Product, ProductSize } from "./product"

/** Sample value. The real delivery prices come from the price sheet. */
const DELIVERY_FEE = usd(15_00)

export interface PricedLine {
  readonly line: CartLine
  readonly product: Product
  readonly size: ProductSize
  readonly total: Money
}

export interface CartPrice {
  readonly lines: readonly PricedLine[]
  /** Pieces that are no longer sold in the way the customer chose. They are never charged. */
  readonly unavailable: readonly CartLine[]
  readonly subtotal: Money
  readonly delivery: Money
  readonly total: Money
}

/** The only place that calculates what a customer pays. */
export function priceCart(cart: readonly CartLine[], products: readonly Product[]): CartPrice {
  const bySlug = new Map(products.map((product) => [product.slug, product]))
  const lines: PricedLine[] = []
  const unavailable: CartLine[] = []

  for (const line of cart) {
    const product = bySlug.get(line.slug)
    const size = product?.sizes.find(({ id }) => id === line.size)
    const canHaveName = !line.cartoucheName || product?.hasCartouche
    if (product && size && product.papyrus.includes(line.papyrus) && canHaveName) {
      lines.push({ line, product, size, total: multiply(size.price, line.quantity) })
    } else {
      unavailable.push(line)
    }
  }

  const subtotal = lines.reduce((sum, line) => add(sum, line.total), usd(0))
  const delivery = lines.length > 0 ? DELIVERY_FEE : usd(0)
  return { lines, unavailable, subtotal, delivery, total: add(subtotal, delivery) }
}
