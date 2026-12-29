import type { Metadata } from "next"

import { Link } from "@/components/link"
import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { Button } from "@/components/ui/button"
import { CatalogBrowser } from "@/features/catalog/components/catalog-browser"
import { ProductGrid } from "@/features/catalog/components/product-grid"
import { getProducts } from "@/features/catalog/queries"
import { getShopView } from "@/features/catalog/shop-view"
import { catalogText } from "@/features/catalog/text"
import { getLocale, getText } from "@/lib/get-locale"
import { pageMetadata } from "@/lib/metadata"

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = await getText(catalogText)
  return pageMetadata("/shop", { title, description })
}

export default async function ShopPage({ searchParams }: PageProps<"/[locale]/shop">) {
  const locale = await getLocale()
  const text = catalogText[locale]
  const { choice, groups, products } = getShopView(await getProducts(), await searchParams, locale)

  return (
    <div className="page-width py-12">
      <h1 className="mb-10">{text.title}</h1>
      <CatalogBrowser choice={choice} groups={groups} count={products.length}>
        <h2 className="sr-only">{text.pieces}</h2>
        {products.length > 0 ? (
          <ProductGrid products={products} isAtTop />
        ) : (
          <PapyrusSheet strips={[9, 5]} seed={6} className="max-w-2xl px-8 py-14 md:px-14">
            <p className="mb-6 font-display text-2xl">{text.nothingFits}</p>
            <Button asChild>
              <Link href="/shop">{text.showAll}</Link>
            </Button>
          </PapyrusSheet>
        )}
      </CatalogBrowser>
    </div>
  )
}
