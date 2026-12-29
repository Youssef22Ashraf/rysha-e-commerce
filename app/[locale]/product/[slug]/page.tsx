import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ViewTransition } from "react"

import { JsonLd } from "@/components/json-ld"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { AddToCart } from "@/features/cart/components/add-to-cart"
import { careText } from "@/features/catalog/care-text"
import { CareTips } from "@/features/catalog/components/care-tips"
import { ProductGrid } from "@/features/catalog/components/product-grid"
import { SizeWall } from "@/features/catalog/components/size-wall"
import { ZoomablePhoto } from "@/features/catalog/components/zoomable-photo"
import { productData } from "@/features/catalog/product-data"
import { getCollection, getProduct, getProductSlugs, getRelatedProducts } from "@/features/catalog/queries"
import { catalogText, pieceText } from "@/features/catalog/text"
import { getLocale } from "@/lib/get-locale"
import { pageMetadata } from "@/lib/metadata"
import { pageNames } from "@/lib/site"

type Props = PageProps<"/[locale]/product/[slug]">

export async function generateStaticParams() {
  return (await getProductSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug)
  if (!product) notFound()

  const { slug, name, description, photo } = product
  return pageMetadata(`/product/${slug}`, { title: name, description, photo })
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug)
  if (!product) notFound()

  const locale = await getLocale()
  const text = catalogText[locale]
  const [collection, related] = await Promise.all([
    getCollection(product.collection),
    getRelatedProducts(product),
  ])
  const { slug, name, photo, sizes, papyrus, hasCartouche } = product

  return (
    <div className="page-width space-y-24 pt-12 md:space-y-32">
      <JsonLd data={productData(product, locale)} />
      <div>
        <Breadcrumbs
          parents={[
            { name: pageNames[locale]["/shop"], page: "/shop" },
            ...(collection
              ? [{ name: collection.name, page: `/collections/${collection.slug}` } as const]
              : []),
          ]}
          current={name}
        />
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-16">
          <ViewTransition name={`piece-${slug}`} share="piece" default="none">
            <div className="relative aspect-square">
              <ZoomablePhoto
                product={{ slug, name, photo }}
                preload
                sizes="(min-width: 80rem) 36rem, (min-width: 48rem) 45vw, 92vw"
              />
            </div>
          </ViewTransition>
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl lg:text-5xl">{name}</h1>
              <p className="mt-3 text-muted-foreground">{pieceText[locale].by(product.artist)}</p>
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
          <h2 id="sizes-title">{text.howBig}</h2>
          <p className="mt-4 max-w-prose text-lg text-muted-foreground">{text.howBigHint}</p>
        </div>
        <SizeWall sizes={sizes} />
      </section>

      <section aria-labelledby="care" className="grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
        <h2 id="care">{careText[locale].title}</h2>
        <CareTips />
      </section>

      {related.length > 0 ? (
        <section aria-labelledby="related">
          <h2 id="related" className="mb-10">
            {text.related}
          </h2>
          <ProductGrid products={related} />
        </section>
      ) : null}
    </div>
  )
}
