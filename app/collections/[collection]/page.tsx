import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Button } from "@/components/ui/button"
import { ProductGrid } from "@/features/catalog/components/product-grid"
import { getCollection, getCollections, getProducts } from "@/features/catalog/queries"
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
    <div className="page-width py-12">
      <Breadcrumbs parents={[pageLink("Shop", "/shop")]} current={collection.name} />
      <h1 className="text-3xl md:text-4xl">{collection.name}</h1>
      <div className="mt-3 mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-muted-foreground">{collection.description}</p>
        <Button asChild variant="outline">
          <Link href={`/shop?collection=${collection.slug}`}>Filter by size or price</Link>
        </Button>
      </div>
      <h2 className="sr-only">Pieces</h2>
      <ProductGrid products={products} />
    </div>
  )
}
