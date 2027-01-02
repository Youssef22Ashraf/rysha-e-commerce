import { ViewTransition } from "react"

import { Link } from "@/components/link"
import { Badge } from "@/components/ui/badge"
import { formatMoney } from "@/core/money"
import { cheapestSize, type Product } from "@/core/product"
import type { FoundProduct } from "@/core/product-filter"
import { getLocale } from "@/lib/get-locale"

import { pieceText } from "../text"
import { ArtworkPhoto } from "./artwork-photo"

/** After filtering, a piece also knows which of its sizes fit. */
export type CardProduct = Product & Partial<Pick<FoundProduct, "matchingSizes">>

interface ProductCardProps {
  product: CardProduct
  loading: "eager" | "lazy"
}

export async function ProductCard({ product, loading }: ProductCardProps) {
  const locale = await getLocale()
  const text = pieceText[locale]
  const { slug, name, photo, isNew, sizes, matchingSizes = sizes } = product
  const size = cheapestSize(matchingSizes)
  const page = `/product/${slug}` as const

  return (
    <article className="group relative">
      <ViewTransition name={`piece-${slug}`} share="piece" default="none">
        <div className="relative h-(--sheet-height) transition-transform duration-300 group-hover:-translate-y-1.5 motion-reduce:transform-none">
          <ArtworkPhoto
            product={{ slug, photo }}
            loading={loading}
            className="object-left drop-shadow-sheet rtl:object-right"
            sizes="(min-width: 80rem) 24rem, (min-width: 40rem) 45vw, 92vw"
          />
        </div>
      </ViewTransition>
      <h3 className="mt-5 text-lg">
        <Link
          href={size.id === sizes[0].id ? page : `${page}?size=${size.id}`}
          className="decoration-link-line decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0"
        >
          {name}
        </Link>
      </h3>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
        <span className="font-medium text-foreground">
          {matchingSizes.length > 1 ? `${text.from} ` : null}
          {formatMoney(size.price, locale)}
        </span>
        <span>{matchingSizes.length > 1 ? text.sizes(matchingSizes.length) : text.size(size)}</span>
        {isNew ? <Badge className="bg-leaf text-white">{text.isNew}</Badge> : null}
      </p>
    </article>
  )
}
