import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { formatMoney } from "@/core/money"
import { lowestPrice, type Product } from "@/core/product"

import { ArtworkPhoto } from "./artwork-photo"

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border bg-card transition-shadow focus-within:ring-2 focus-within:ring-ring hover:shadow-md">
      <div className="relative aspect-square overflow-hidden">
        <ArtworkPhoto
          photo={product.photo}
          sizes="(min-width: 80rem) 19rem, (min-width: 40rem) 45vw, 92vw"
          className="transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
        />
        {product.isNew ? <Badge className="absolute top-3 right-3">New</Badge> : null}
      </div>
      <div className="flex grow flex-col gap-1 p-4">
        <h3 className="text-lg">
          <Link href={`/product/${product.slug}`} className="outline-none after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground">By {product.artist}</p>
        <p className="mt-auto flex items-baseline justify-between pt-3">
          <span className="font-medium">From {formatMoney(lowestPrice(product))}</span>
          <span className="text-sm text-muted-foreground">{product.sizes.length} sizes</span>
        </p>
      </div>
    </article>
  )
}
