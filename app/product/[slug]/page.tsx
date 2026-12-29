import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { JsonLd } from "@/components/json-ld"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { AddToCart } from "@/features/cart/components/add-to-cart"
import { ArtworkPhoto } from "@/features/catalog/components/artwork-photo"
import { ProductGrid } from "@/features/catalog/components/product-grid"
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
  const { slug, name, sizes, papyrus } = product

  return (
    <div className="page-width py-12">
      <JsonLd data={productData(product)} />
      <Breadcrumbs
        parents={[
          pageLink("Shop", "/shop"),
          ...(collection ? [pageLink(collection.name, `/collections/${collection.slug}`)] : []),
        ]}
        current={name}
      />

      <div className="grid gap-10 md:grid-cols-2 lg:gap-16">
        <div className="relative aspect-square overflow-hidden rounded-lg border">
          <ArtworkPhoto
            photo={product.photo}
            preload
            sizes="(min-width: 80rem) 36rem, (min-width: 48rem) 45vw, 92vw"
          />
        </div>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl md:text-4xl">{name}</h1>
            <p className="mt-2 text-muted-foreground">By {product.artist}</p>
          </div>
          <p className="max-w-prose">{product.description}</p>
          <AddToCart product={{ slug, name, sizes, papyrus }} />
        </div>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="related" className="mt-20">
          <h2 id="related" className="mb-8 text-2xl md:text-3xl">
            You may also like
          </h2>
          <ProductGrid products={related} />
        </section>
      ) : null}
    </div>
  )
}
