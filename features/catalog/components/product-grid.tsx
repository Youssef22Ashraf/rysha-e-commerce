import { ProductCard, type CardProduct } from "./product-card"

interface ProductGridProps {
  products: readonly CardProduct[]
  /** For a grid at the top of a page. The first photos load at once, and the others when they come into view. */
  isAtTop?: boolean
}

const FIRST_ROW = 4

export function ProductGrid({ products, isAtTop = false }: ProductGridProps) {
  return (
    // The number of columns follows the space around the grid, not the size of the screen.
    <div className="@container">
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 @lg:gap-x-7 @3xl:grid-cols-3 @6xl:grid-cols-4">
        {products.map((product, index) => (
          <li key={product.slug}>
            <ProductCard product={product} loading={isAtTop && index < FIRST_ROW ? "eager" : "lazy"} />
          </li>
        ))}
      </ul>
    </div>
  )
}
