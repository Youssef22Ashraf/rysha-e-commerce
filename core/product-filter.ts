import { compare, usd, type Money } from "./money"
import { cheapestSize, type AtLeastOne, type Product, type ProductSize } from "./product"

export const filterNames = ["collection", "subject", "size", "price"] as const
export type FilterName = (typeof filterNames)[number]

/** The chosen values of each filter. An empty list means that any value is fine. */
export type ProductFilter = Readonly<Record<FilterName, readonly string[]>>

export const noFilter: ProductFilter = { collection: [], subject: [], size: [], price: [] }

export interface PriceRange {
  readonly id: string
  readonly label: string
  readonly from: Money
  /** The first price that is too high. */
  readonly below?: Money
}

/** Sample steps. They follow the real prices once the price sheet is ready. */
export const priceRanges: readonly PriceRange[] = [
  { id: "under-50", label: "Under $50", from: usd(0), below: usd(50_00) },
  { id: "50-to-100", label: "$50 to $100", from: usd(50_00), below: usd(100_00) },
  { id: "from-100", label: "$100 and over", from: usd(100_00) },
]

const isInRange = (price: Money, { from, below }: PriceRange): boolean =>
  compare(price, from) >= 0 && (!below || compare(price, below) < 0)

const checks: Record<FilterName, (product: Product, size: ProductSize, value: string) => boolean> = {
  collection: (product, _, value) => product.collection === value,
  subject: (product, _, value) => product.subject === value,
  size: (_, size, value) => size.id === value,
  price: (_, size, value) => priceRanges.some((range) => range.id === value && isInRange(size.price, range)),
}

export interface FoundProduct extends Product {
  /** The sizes that fit every filter. Cards show the price of these sizes only. */
  readonly matchingSizes: AtLeastOne<ProductSize>
}

/** A piece is found when one of its sizes fits every filter at the same time. */
export function filterProducts(products: readonly Product[], filter: ProductFilter): FoundProduct[] {
  return products.flatMap((product) => {
    const [first, ...others] = product.sizes.filter((size) =>
      filterNames.every(
        (name) =>
          filter[name].length === 0 || filter[name].some((value) => checks[name](product, size, value)),
      ),
    )
    return first ? [{ ...product, matchingSizes: [first, ...others] }] : []
  })
}

export const sortOrders = ["featured", "price-low", "price-high"] as const
export type SortOrder = (typeof sortOrders)[number]

export function sortProducts(products: readonly FoundProduct[], order: SortOrder): readonly FoundProduct[] {
  if (order === "featured") return products
  const direction = order === "price-low" ? 1 : -1
  return products.toSorted(
    (a, b) => direction * compare(cheapestSize(a.matchingSizes).price, cheapestSize(b.matchingSizes).price),
  )
}
