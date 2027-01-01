import { placesOf } from "@/core/product"
import { cn } from "@/lib/utils"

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
      <ul className="grid grid-flow-dense grid-cols-[repeat(var(--columns),minmax(0,1fr))] gap-x-(--gap) gap-y-10 [--columns:2] [--gap:1rem] [--sheet-height:calc((100cqw_-_(var(--columns)_-_1)_*_var(--gap))_/_var(--columns)_*_1.25)] @lg:[--gap:1.75rem] @3xl:[--columns:3] @6xl:[--columns:4]">
        {products.map((product, index) => (
          <li key={product.slug} className={cn(placesOf(product) === 2 && "col-span-2")}>
            <ProductCard product={product} loading={isAtTop && index < FIRST_ROW ? "eager" : "lazy"} />
          </li>
        ))}
      </ul>
    </div>
  )
}
