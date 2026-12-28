import type { Metadata } from "next"
import Link from "next/link"

import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { Button } from "@/components/ui/button"
import { CatalogBrowser } from "@/features/catalog/components/catalog-browser"
import { ProductGrid } from "@/features/catalog/components/product-grid"
import { getProducts } from "@/features/catalog/queries"
import { getShopView } from "@/features/catalog/shop-view"

export const metadata: Metadata = {
  title: "All pieces",
  description: "Every Rysha piece on papyrus. Choose by collection, subject, size or price.",
}

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const { choice, groups, products } = getShopView(await getProducts(), await searchParams)

  return (
    <div className="page-width py-12">
      <h1 className="mb-10">All pieces</h1>
      <CatalogBrowser choice={choice} groups={groups} count={products.length}>
        <h2 className="sr-only">Pieces</h2>
        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <PapyrusSheet strips={[9, 5]} seed={6} className="max-w-2xl px-8 py-14 md:px-14">
            <p className="mb-6 font-display text-2xl">No piece fits all of these choices.</p>
            <Button asChild>
              <Link href="/shop">Show all pieces</Link>
            </Button>
          </PapyrusSheet>
        )}
      </CatalogBrowser>
    </div>
  )
}
