import type { Metadata } from "next"
import Image from "next/image"

import { SignPicture } from "@/components/hieroglyphs/sign"
import { Link } from "@/components/link"
import { sharedText } from "@/components/text"
import { Button } from "@/components/ui/button"
import { getCartouchePiece } from "@/features/catalog/queries"
import { getLocale, getText } from "@/lib/get-locale"
import { pageMetadata } from "@/lib/metadata"
import cartouche from "@/public/products/pharaonic-cartouche-lotus.jpg"

import { aboutText } from "./text"

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = await getText(aboutText)
  return pageMetadata("/about", { title, description })
}

export default async function AboutPage() {
  const locale = await getLocale()
  const text = aboutText[locale]
  const piece = await getCartouchePiece()
  return (
    <div className="page-width grid gap-12 py-14 md:grid-cols-[1.1fr_1fr] md:gap-16 md:py-20 lg:gap-24">
      <div>
        <h1>{text.heading}</h1>
        <div className="mt-10 flex gap-6">
          <SignPicture name="feather" className="h-28 shrink-0" />
          <p className="max-w-md self-center text-xl">{text.feather}</p>
        </div>
        <div className="mt-10 max-w-prose space-y-5 text-lg">
          <p>{text.founder}</p>
          <p>{text.making}</p>
          <p>{text.today}</p>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Button asChild size="lg">
            <Link href="/shop">{sharedText[locale].seeAllPieces}</Link>
          </Button>
          <Link href="/contact" className="py-2 font-medium text-link">
            {text.contact}
          </Link>
        </div>
      </div>
      {piece ? (
        <figure>
          <Image
            src={cartouche}
            alt={piece.photo?.alt ?? ""}
            sizes="(min-width: 80rem) 33rem, (min-width: 48rem) 43vw, 92vw"
            className="w-full"
          />
          <figcaption className="mt-3 text-sm text-muted-foreground">
            <Link href={`/product/${piece.slug}`} className="text-link">
              {piece.name}
            </Link>
            {text.byArtist}
          </figcaption>
        </figure>
      ) : null}
    </div>
  )
}
