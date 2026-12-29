import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import cartouche from "@/public/products/pharaonic-cartouche-lotus.jpg"

export const metadata: Metadata = {
  title: "Our story",
  description: "Rysha is a family workshop in Cairo making papyrus art by Ashraf Youssef since 1985.",
}

export default function AboutPage() {
  return (
    <div className="page-width grid gap-10 py-12 md:grid-cols-2 md:gap-16 md:py-20">
      <div className="space-y-5">
        <h1 className="text-4xl md:text-5xl">A family workshop since 1985</h1>
        <p className="text-lg text-muted-foreground">
          Rysha (
          <span lang="ar" className="font-arabic">
            ريشة
          </span>
          ) is the Arabic word for feather. It stands for the light, careful hand that every piece needs.
        </p>
        <p>
          Our founder, the artist Ashraf Youssef, learned traditional Egyptian art from his father in Cairo.
          He has worked with papyrus for more than 35 years, drawing both Pharaonic symbols and Islamic
          calligraphy.
        </p>
        <p>
          Today we make pieces for homes and gifts, and we work with Japanese schools in Egypt, sports
          federations, and families planning weddings and events.
        </p>
        <div className="flex flex-wrap gap-3 pt-3">
          <Button asChild>
            <Link href="/shop">See all pieces</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </div>
      <Image
        src={cartouche}
        alt="Pharaonic Cartouche and Lotus by Ashraf Youssef"
        sizes="(min-width: 80rem) 36rem, (min-width: 48rem) 45vw, 92vw"
        className="w-full rounded-lg"
      />
    </div>
  )
}
