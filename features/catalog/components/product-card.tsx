import Link from "next/link"
import { ViewTransition } from "react"

import { Badge } from "@/components/ui/badge"
import { formatMoney } from "@/core/money"
import { cheapestSize, sizeLabel, type Product } from "@/core/product"
import type { FoundProduct } from "@/core/product-filter"

import { ArtworkPhoto } from "./artwork-photo"

/** After filtering, a piece also knows which of its sizes fit. */
export type CardProduct = Product & Partial<Pick<FoundProduct, "matchingSizes">>

export function ProductCard({ product }: { product: CardProduct }) {
  const { slug, name, isNew, sizes, matchingSizes = sizes } = product
  const size = cheapestSize(matchingSizes)
  const page = `/product/${slug}` as const

  return (
    <article className="group relative">
      <ViewTransition name={`piece-${slug}`} share="piece" default="none">
        <div className="relative aspect-square transition-transform duration-300 group-hover:-translate-y-1.5 motion-reduce:transform-none">
          <ArtworkPhoto product={product} sizes="(min-width: 80rem) 19rem, (min-width: 40rem) 45vw, 92vw" />
        </div>
      </ViewTransition>
      {isNew ? <Badge className="absolute start-3 top-3 bg-leaf">New</Badge> : null}
      <h3 className="mt-5 text-lg">
        <Link
          href={size.id === sizes[0].id ? page : `${page}?size=${size.id}`}
          className="decoration-link-line decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0"
        >
          {name}
        </Link>
      </h3>
      <p className="mt-1.5 flex flex-wrap gap-x-3 text-muted-foreground">
        <span className="font-medium text-foreground">
          {matchingSizes.length > 1 ? "From " : null}
          {formatMoney(size.price)}
        </span>
        <span>{matchingSizes.length > 1 ? `${matchingSizes.length} sizes` : sizeLabel(size)}</span>
      </p>
    </article>
  )
}
