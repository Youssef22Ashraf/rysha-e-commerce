import Image from "next/image"
import Link from "next/link"

import { InstagramButton } from "@/components/instagram-button"
import { JsonLd } from "@/components/json-ld"
import { Button } from "@/components/ui/button"
import { ProductGrid } from "@/features/catalog/components/product-grid"
import { getCollections, getProducts } from "@/features/catalog/queries"
import { site } from "@/lib/site"
import { absoluteUrl } from "@/lib/site-url"
import cartouche from "@/public/products/pharaonic-cartouche-lotus.jpg"

export default async function HomePage() {
  const [collections, featured] = await Promise.all([getCollections(), getProducts({ featured: true })])

  return (
    <>
      <JsonLd
        data={{
          "@type": "OnlineStore",
          name: site.name,
          alternateName: site.arabicName,
          description: site.description,
          url: absoluteUrl("/"),
          logo: absoluteUrl("/images/rysha-emblem.png"),
          sameAs: [site.instagram.url],
        }}
      />
      <section className="bg-beige-100">
        <div className="page-width grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
          <div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl">Handmade Pharaonic and Islamic art</h1>
            <p className="mt-6 max-w-lg text-lg text-muted-foreground">
              Papyrus art and Arabic calligraphy from a family workshop in Egypt, for your home or as a gift.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/shop">See all pieces</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/custom">Order something custom</Link>
              </Button>
            </div>
          </div>
          <Image
            src={cartouche}
            alt="Pharaonic Cartouche and Lotus, a framed papyrus standing on a shelf"
            preload
            sizes="(min-width: 80rem) 36rem, (min-width: 48rem) 45vw, 92vw"
            className="w-full rounded-lg"
          />
        </div>
      </section>

      <section aria-labelledby="collections" className="page-width py-16 md:py-20">
        <h2 id="collections" className="text-3xl md:text-4xl">
          Our collections
        </h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {collections.map(({ slug, name, description }) => (
            <li key={slug} className="flex flex-col items-start gap-3 rounded-lg border bg-card p-8">
              <h3 className="text-2xl">{name}</h3>
              <p className="grow text-muted-foreground">{description}</p>
              <Button asChild variant="outline">
                <Link href={`/collections/${slug}`}>See {name}</Link>
              </Button>
            </li>
          ))}
          <li className="flex flex-col items-start gap-3 rounded-lg border bg-card p-8">
            <h3 className="text-2xl">Custom work</h3>
            <p className="grow text-muted-foreground">
              Certificates, menus, invitations and names, made for you.
            </p>
            <Button asChild variant="outline">
              <Link href="/custom">See custom work</Link>
            </Button>
          </li>
        </ul>
      </section>

      <section aria-labelledby="featured" className="border-y bg-beige-50">
        <div className="page-width py-16 md:py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 id="featured" className="text-3xl md:text-4xl">
              Featured pieces
            </h2>
            <Button asChild variant="outline">
              <Link href="/shop">See all pieces</Link>
            </Button>
          </div>
          <ProductGrid products={featured} />
        </div>
      </section>

      <section aria-labelledby="follow" className="page-width py-16 text-center md:py-20">
        <h2 id="follow" className="text-3xl">
          New work, first on Instagram
        </h2>
        <p className="mx-auto mt-3 mb-6 max-w-lg text-muted-foreground">
          See the newest designs and ask us anything about a piece.
        </p>
        <InstagramButton>Follow {site.instagram.handle}</InstagramButton>
      </section>
    </>
  )
}
