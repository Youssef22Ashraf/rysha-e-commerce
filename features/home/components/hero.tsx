import Link from "next/link"

import { Cartouche } from "@/components/hieroglyphs/cartouche"
import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { Button } from "@/components/ui/button"

export function Hero() {
  return (
    // The sheet lies half on the maroon and half on the page below it.
    <section className="relative z-10 mb-36 on-maroon">
      <div className="page-width grid gap-10 pt-12 lg:grid-cols-[1fr_27rem] lg:gap-16 lg:pt-20">
        <div>
          <h1 className="max-w-[11.5ch] text-[clamp(2.75rem,6vw,5.25rem)] leading-[1.03] text-wrap">
            Papyrus art, made by hand in Egypt
          </h1>
          <p className="mt-6 max-w-md text-lg text-muted-foreground lg:mt-8 lg:text-xl">
            Pharaonic pictures and Arabic calligraphy from a family workshop, for your home or as a gift.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Button asChild size="lg">
              <Link href="/shop">See all pieces</Link>
            </Button>
            <Link href="/custom" className="py-2 font-medium text-link">
              Order something custom
            </Link>
          </div>
        </div>
        <PapyrusSheet
          isLaid
          strips={[9, 12]}
          seed={4}
          className="-mb-20 flex h-128 flex-col items-center p-9 lg:h-148"
        >
          <Cartouche
            signs={["mouth", "twoReeds", "pool", "vulture"]}
            label="The name Rysha in hieroglyphs"
            isPainted
            className="min-h-0 flex-1"
          />
          <p className="mt-5 text-center">
            <span className="font-display text-2xl">Rysha</span>
            <br />
            the Arabic word for feather
          </p>
        </PapyrusSheet>
      </div>
    </section>
  )
}
