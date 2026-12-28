import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { CollectionGround } from "@/features/catalog/components/collection-ground"
import { ProductGrid } from "@/features/catalog/components/product-grid"
import { getCollection, getCollections, getProducts } from "@/features/catalog/queries"
import { pieceCount } from "@/core/product"
import { pageLink } from "@/lib/links"

type Props = PageProps<"/collections/[collection]">

export async function generateStaticParams() {
  return (await getCollections()).map(({ slug }) => ({ collection: slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = await getCollection((await params).collection)
  if (!collection) notFound()

  return { title: collection.name, description: collection.description }
}

export default async function CollectionPage({ params }: Props) {
  const collection = await getCollection((await params).collection)
  if (!collection) notFound()

  const products = await getProducts({ collection: collection.slug })

  return (
    <div className="page-width pt-12">
      <Breadcrumbs parents={[pageLink("Shop", "/shop")]} current={collection.name} />
      <CollectionGround collection={collection.slug}>
        <div>
          <h1>{collection.name}</h1>
          <p className="mt-3 text-lg">{collection.description}</p>
        </div>
      </CollectionGround>
      <div className="mt-14 mb-8 flex flex-wrap items-baseline justify-between gap-4">
        <p className="text-muted-foreground">{pieceCount(products.length)}</p>
        <Link href={`/shop?collection=${collection.slug}`} className="py-2 font-medium text-link">
          Filter by size or price
        </Link>
      </div>
      <h2 className="sr-only">Pieces</h2>
      <ProductGrid products={products} />
    </div>
  )
}
