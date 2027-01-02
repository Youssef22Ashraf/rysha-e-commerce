import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { Link } from "@/components/link"
import { collectionSlugs } from "@/features/catalog/collections"
import { CollectionGround } from "@/features/catalog/components/collection-ground"
import { ProductGrid } from "@/features/catalog/components/product-grid"
import { getCollection, getProducts } from "@/features/catalog/queries"
import { catalogText, pieceText } from "@/features/catalog/text"
import { GlowingPiece } from "@/features/glow/components/glowing-piece"
import { getLocale } from "@/lib/get-locale"
import { pageMetadata } from "@/lib/metadata"
import { pageNames } from "@/lib/site"

type Props = PageProps<"/[locale]/collections/[collection]">

export const generateStaticParams = () => collectionSlugs.map((slug) => ({ collection: slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = await getCollection((await params).collection)
  if (!collection) notFound()

  const { slug, name, description } = collection
  return pageMetadata(`/collections/${slug}`, { title: name, description })
}

export default async function CollectionPage({ params }: Props) {
  const collection = await getCollection((await params).collection)
  if (!collection) notFound()

  const locale = await getLocale()
  const text = catalogText[locale]
  const products = await getProducts({ collection: collection.slug })

  return (
    <>
      <div className="page-width pt-12">
        <Breadcrumbs
          parents={[{ name: pageNames[locale]["/shop"], page: "/shop" }]}
          current={collection.name}
        />
        <CollectionGround collection={collection.slug}>
          <div>
            <h1>{collection.name}</h1>
            <p className="mt-3 text-lg">{collection.description}</p>
          </div>
        </CollectionGround>
        <div className="mt-14 mb-8 flex flex-wrap items-baseline justify-between gap-4">
          <p className="text-muted-foreground">{pieceText[locale].pieces(products.length)}</p>
          <Link href={`/shop?collection=${collection.slug}`} className="py-2 font-medium text-link">
            {text.filterCollection}
          </Link>
        </div>
        <h2 className="sr-only">{text.pieces}</h2>
        <ProductGrid products={products} isAtTop />
      </div>
      {collection.slug === "islamic" && (
        <div className="mt-24 md:mt-32">
          <GlowingPiece />
        </div>
      )}
    </>
  )
}
