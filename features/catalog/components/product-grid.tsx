import { ProductCard, type CardProduct } from "./product-card"

export function ProductGrid({ products }: { products: readonly CardProduct[] }) {
  return (
    // The number of columns follows the space around the grid, not the size of the screen.
    <div className="@container">
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 @lg:gap-x-7 @3xl:grid-cols-3 @6xl:grid-cols-4">
        {products.map((product) => (
          <li key={product.slug}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </div>
  )
}
