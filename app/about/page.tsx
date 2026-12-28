import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { SignPicture } from "@/components/hieroglyphs/sign"
import { Button } from "@/components/ui/button"
import cartouche from "@/public/products/pharaonic-cartouche-lotus.jpg"

export const metadata: Metadata = {
  title: "Our story",
  description: "Rysha is a family workshop in Cairo making papyrus art by Ashraf Youssef since 1985.",
}

export default function AboutPage() {
  return (
    <div className="page-width grid gap-12 py-14 md:grid-cols-[1.1fr_1fr] md:gap-16 md:py-20 lg:gap-24">
      <div>
        <h1>A family workshop since 1985</h1>
        <div className="mt-10 flex gap-6">
          <SignPicture name="feather" className="h-28 shrink-0" />
          <p className="max-w-md self-center text-xl">
            Rysha (
            <span lang="ar" className="font-arabic">
              ريشة
            </span>
            ) is the Arabic word for feather. It stands for the light, careful hand that every piece needs.
          </p>
        </div>
        <div className="mt-10 max-w-prose space-y-5 text-lg">
          <p>
            Our founder, the artist Ashraf Youssef, learned traditional Egyptian art from his father in Cairo.
            He has worked with papyrus for more than 35 years, drawing both Pharaonic symbols and Islamic
            calligraphy.
          </p>
          <p>
            Today we make pieces for homes and gifts, and we work with Japanese schools in Egypt, sports
            federations, and families planning weddings and events.
          </p>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Button asChild size="lg">
            <Link href="/shop">See all pieces</Link>
          </Button>
          <Link href="/contact" className="py-2 font-medium text-link">
            Contact us
          </Link>
        </div>
      </div>
      <figure>
        <Image
          src={cartouche}
          alt="Framed papyrus with an empty cartouche ringed by hieroglyph letters, under a winged sun and between two lotus flowers"
          sizes="(min-width: 80rem) 33rem, (min-width: 48rem) 43vw, 92vw"
          className="w-full"
        />
        <figcaption className="mt-3 text-sm text-muted-foreground">
          <Link href="/product/pharaonic-cartouche-lotus" className="text-link">
            Pharaonic Cartouche & Lotus
          </Link>
          , drawn by Ashraf Youssef
        </figcaption>
      </figure>
    </div>
  )
}
