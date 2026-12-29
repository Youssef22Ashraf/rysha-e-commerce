import type { Product } from "@/core/product"

import { ProductCard } from "./product-card"

export function ProductGrid({ products }: { products: readonly Product[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <li key={product.slug}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  )
}
