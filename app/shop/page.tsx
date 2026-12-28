import type { Metadata } from "next"

import { ProductGrid } from "@/features/catalog/components/product-grid"
import { getProducts } from "@/features/catalog/queries"

export const metadata: Metadata = { title: "All pieces" }

export default async function ShopPage() {
  const products = await getProducts()

  return (
    <div className="page-width py-12">
      <h1 className="mb-8 text-3xl md:text-4xl">All pieces</h1>
      <h2 className="sr-only">Pieces</h2>
      <ProductGrid products={products} />
    </div>
  )
}
