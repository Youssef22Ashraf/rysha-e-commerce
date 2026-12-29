import Link from "next/link"

import { JsonLd } from "@/components/json-ld"
import { ProductGrid } from "@/features/catalog/components/product-grid"
import { getCartouchePiece, getProducts } from "@/features/catalog/queries"
import { CollectionDoors } from "@/features/home/components/collection-doors"
import { CustomWork } from "@/features/home/components/custom-work"
import { Hero } from "@/features/home/components/hero"
import { StoryTeaser } from "@/features/papyrus-story/components/story-teaser"
import { site } from "@/lib/site"
import { absoluteUrl } from "@/lib/site-url"

export default async function HomePage() {
  return (
    <>
      <JsonLd
        data={{
          "@type": "OnlineStore",
          name: site.name,
          alternateName: site.arabicName,
          description: site.description,
          url: absoluteUrl("/"),
          logo: absoluteUrl("/images/rysha-emblem.svg"),
          sameAs: [site.instagram.url],
        }}
      />
      <Hero pieceSlug={(await getCartouchePiece())?.slug} />
      <div className="space-y-24 md:space-y-32">
        <section aria-labelledby="featured" className="page-width">
          <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="featured">Featured pieces</h2>
            <Link href="/shop" className="py-2 font-medium text-link">
              See all pieces
            </Link>
          </div>
          <ProductGrid products={await getProducts({ featured: true })} />
        </section>
        <CollectionDoors />
        <StoryTeaser />
        <CustomWork />
      </div>
    </>
  )
}
