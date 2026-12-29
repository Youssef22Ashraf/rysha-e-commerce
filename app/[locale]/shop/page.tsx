import type { Metadata } from "next"

import { Link } from "@/components/link"
import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { Button } from "@/components/ui/button"
import { CatalogBrowser } from "@/features/catalog/components/catalog-browser"
import { ProductGrid } from "@/features/catalog/components/product-grid"
import { getProducts, searchProducts } from "@/features/catalog/queries"
import { shopAddress, wordsIn } from "@/features/catalog/shop-address"
import { getShopView } from "@/features/catalog/shop-view"
import { catalogText } from "@/features/catalog/text"
import { getLocale, getText } from "@/lib/get-locale"
import { pageMetadata } from "@/lib/metadata"
import { pageNames } from "@/lib/site"

type ShopPageProps = PageProps<"/[locale]/shop">

export async function generateMetadata({ searchParams }: ShopPageProps): Promise<Metadata> {
  const { title, searchTitle, description } = await getText(catalogText)
  const words = wordsIn(await searchParams)
  const metadata = await pageMetadata("/shop", { title: words ? searchTitle(words) : title, description })
  // Anyone can write words into an address, so a search stays out of the search engines.
  return words ? { ...metadata, robots: { index: false } } : metadata
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const locale = await getLocale()
  const text = catalogText[locale]
  const params = await searchParams
  const { found, hasAllWords } = await searchProducts(wordsIn(params))
  const { choice, groups, products } = getShopView({ all: await getProducts(), found, params, locale })
  // When only the filters hide what was found, the words and the order stay.
  const isHidden = found.length > 0 && choice.words !== ""
  const customWork = (
    <Link href="/custom" className="font-medium text-link">
      {pageNames[locale]["/custom"]}
    </Link>
  )

  return (
    <div className="page-width py-12">
      <h1 className="mb-8">{text.title}</h1>
      <CatalogBrowser
        choice={choice}
        groups={groups}
        count={products.length}
        note={hasAllWords || products.length === 0 ? undefined : text.hasSomeWords}
      >
        <h2 className="sr-only">{text.pieces}</h2>
        {products.length > 0 ? (
          <>
            <ProductGrid products={products} isAtTop />
            {choice.words ? (
              <p className="mt-12 text-muted-foreground">
                {text.somethingElse} {customWork}
              </p>
            ) : null}
          </>
        ) : (
          <PapyrusSheet strips={[9, 5]} seed={6} className="max-w-2xl px-8 py-14 md:px-14">
            <p className="font-display text-2xl">{found.length > 0 ? text.nothingFits : text.nothingFound}</p>
            {found.length > 0 ? null : <p className="mt-3">{text.nothingFoundHint}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Button asChild>
                {isHidden ? (
                  <Link href={shopAddress({ words: choice.words, sort: choice.sort })}>
                    {text.clearFilters}
                  </Link>
                ) : (
                  <Link href="/shop">{text.showAll}</Link>
                )}
              </Button>
              {found.length > 0 ? null : customWork}
            </div>
          </PapyrusSheet>
        )}
      </CatalogBrowser>
    </div>
  )
}
