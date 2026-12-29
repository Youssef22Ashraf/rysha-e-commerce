import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ViewTransition } from "react"

import { JsonLd } from "@/components/json-ld"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { AddToCart } from "@/features/cart/components/add-to-cart"
import { ArtworkPhoto } from "@/features/catalog/components/artwork-photo"
import { ProductGrid } from "@/features/catalog/components/product-grid"
import { SizeWall } from "@/features/catalog/components/size-wall"
import { productData } from "@/features/catalog/product-data"
import { getCollection, getProduct, getProducts, getRelatedProducts } from "@/features/catalog/queries"
import { pageLink } from "@/lib/links"
import { shareCard } from "@/lib/metadata"

type Props = PageProps<"/product/[slug]">

export async function generateStaticParams() {
  return (await getProducts()).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug)
  if (!product) notFound()

  const { name, description, photo } = product
  return {
    title: name,
    description,
    ...(photo && { openGraph: { ...shareCard, images: { url: photo.src, alt: photo.alt } } }),
  }
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug)
  if (!product) notFound()

  const [collection, related] = await Promise.all([
    getCollection(product.collection),
    getRelatedProducts(product),
  ])
  const { slug, name, sizes, papyrus, hasCartouche } = product

  return (
    <div className="page-width space-y-24 pt-12 md:space-y-32">
      <JsonLd data={productData(product)} />
      <div>
        <Breadcrumbs
          parents={[
            pageLink("Shop", "/shop"),
            ...(collection ? [pageLink(collection.name, `/collections/${collection.slug}`)] : []),
          ]}
          current={name}
        />
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-16">
          <ViewTransition name={`piece-${slug}`} share="piece" default="none">
            <div className="relative aspect-square">
              <ArtworkPhoto
                product={product}
                preload
                sizes="(min-width: 80rem) 36rem, (min-width: 48rem) 45vw, 92vw"
              />
            </div>
          </ViewTransition>
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl lg:text-5xl">{name}</h1>
              <p className="mt-3 text-muted-foreground">By {product.artist}</p>
            </div>
            <p className="max-w-prose text-lg">{product.description}</p>
            <AddToCart product={{ slug, name, sizes, papyrus, hasCartouche }} />
          </div>
        </div>
      </div>

      <section
        id="sizes"
        aria-labelledby="sizes-title"
        className="grid scroll-mt-28 items-center gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16"
      >
        <div>
          <h2 id="sizes-title">How big is each size?</h2>
          <p className="mt-4 max-w-prose text-lg text-muted-foreground">
            Every sheet is drawn to scale above a sofa two metres wide. Press one to choose its size.
          </p>
        </div>
        <SizeWall sizes={sizes} />
      </section>

      {related.length > 0 ? (
        <section aria-labelledby="related">
          <h2 id="related" className="mb-10">
            You may also like
          </h2>
          <ProductGrid products={related} />
        </section>
      ) : null}
    </div>
  )
}
