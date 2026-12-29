import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { formatMoney } from "@/core/money"
import { cheapestSize, sizeLabel, type Product } from "@/core/product"
import type { FoundProduct } from "@/core/product-filter"

import { ArtworkPhoto } from "./artwork-photo"

/** After filtering, a piece also knows which of its sizes fit. */
export type CardProduct = Product & Partial<Pick<FoundProduct, "matchingSizes">>

export function ProductCard({ product }: { product: CardProduct }) {
  const { slug, name, artist, photo, isNew, sizes, matchingSizes = sizes } = product
  const size = cheapestSize(matchingSizes)
  const page = `/product/${slug}` as const

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border bg-card transition-shadow focus-within:ring-2 focus-within:ring-ring hover:shadow-md">
      <div className="relative aspect-square overflow-hidden">
        <ArtworkPhoto
          photo={photo}
          sizes="(min-width: 80rem) 19rem, (min-width: 40rem) 45vw, 92vw"
          className="transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
        />
        {isNew ? <Badge className="absolute top-3 right-3">New</Badge> : null}
      </div>
      <div className="flex grow flex-col gap-1 p-4">
        <h3 className="text-lg">
          <Link
            href={size.id === sizes[0].id ? page : `${page}?size=${size.id}`}
            className="outline-none after:absolute after:inset-0"
          >
            {name}
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground">By {artist}</p>
        <p className="mt-auto flex items-baseline justify-between pt-3">
          <span className="font-medium">
            {matchingSizes.length > 1 ? "From " : null}
            {formatMoney(size.price)}
          </span>
          <span className="text-sm text-muted-foreground">
            {matchingSizes.length > 1 ? `${matchingSizes.length} sizes` : sizeLabel(size)}
          </span>
        </p>
      </div>
    </article>
  )
}
