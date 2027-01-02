import type { Metadata } from "next"

import { JsonLd } from "@/components/json-ld"
import { Link } from "@/components/link"
import { sharedText } from "@/components/text"
import { ProductGrid } from "@/features/catalog/components/product-grid"
import { getCartouchePiece, getProducts } from "@/features/catalog/queries"
import { GlowingPiece } from "@/features/glow/components/glowing-piece"
import { Artist } from "@/features/home/components/artist"
import { CollectionDoors } from "@/features/home/components/collection-doors"
import { CustomWork } from "@/features/home/components/custom-work"
import { Hero } from "@/features/home/components/hero"
import { homeText } from "@/features/home/text"
import { StoryTeaser } from "@/features/papyrus-story/components/story-teaser"
import { getLocale, getText } from "@/lib/get-locale"
import { pageMetadata } from "@/lib/metadata"
import { addressIn } from "@/lib/pages"
import { instagram, siteText } from "@/lib/site"
import { absoluteUrl } from "@/lib/site-url"

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = await getText(siteText)
  return pageMetadata("/", { title: { absolute: title }, description })
}

export default async function HomePage() {
  const locale = await getLocale()
  const { name, description } = siteText[locale]
  return (
    <>
      <JsonLd
        data={{
          "@type": "OnlineStore",
          name,
          alternateName: siteText[locale === "ar" ? "en" : "ar"].name,
          description,
          url: absoluteUrl(addressIn(locale, "/")),
          logo: absoluteUrl("/images/rysha-logo.svg"),
          sameAs: [instagram.url],
        }}
      />
      <Hero pieceSlug={(await getCartouchePiece())?.slug} />
      <div className="space-y-24 md:space-y-32">
        <section aria-labelledby="featured" className="page-width">
          <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="featured">{homeText[locale].featured}</h2>
            <Link href="/shop" className="py-2 font-medium text-link">
              {sharedText[locale].seeAllPieces}
            </Link>
          </div>
          <ProductGrid products={await getProducts({ featured: true })} />
        </section>
        <GlowingPiece />
        <CollectionDoors />
        <Artist />
        <StoryTeaser />
        <CustomWork />
      </div>
    </>
  )
}
