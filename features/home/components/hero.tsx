import { Link } from "@/components/link"
import { sharedText } from "@/components/text"
import { Button } from "@/components/ui/button"
import { getLocale } from "@/lib/get-locale"

import { homeText } from "../text"
import { HeroSheet } from "./hero-sheet"

interface HeroProps {
  /** The piece on which a name can be ordered. */
  pieceSlug?: string
}

export async function Hero({ pieceSlug }: HeroProps) {
  const locale = await getLocale()
  const text = homeText[locale]
  return (
    // The sheet lies half on the maroon and half on the page below it.
    <section className="relative z-10 mb-36 on-maroon">
      <div className="page-width grid gap-10 pt-12 lg:grid-cols-[1fr_27rem] lg:gap-16 lg:pt-20">
        <div>
          <h1 className="max-w-[11.5ch] text-[clamp(2.75rem,6vw,5.25rem)] leading-[1.03] ltr:text-wrap rtl:leading-[1.25]">
            {text.title}
          </h1>
          <p className="mt-6 max-w-md text-lg text-muted-foreground lg:mt-8 lg:text-xl">{text.intro}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Button asChild size="lg">
              <Link href="/shop">{sharedText[locale].seeAllPieces}</Link>
            </Button>
            <Link href="/custom" className="py-2 font-medium text-link">
              {text.orderCustom}
            </Link>
          </div>
        </div>
        <HeroSheet pieceSlug={pieceSlug} />
      </div>
    </section>
  )
}
