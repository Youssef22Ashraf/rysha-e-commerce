import { Trash2 } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { lineKey } from "@/core/cart"
import { formatMoney } from "@/core/money"
import type { PricedLine } from "@/core/pricing"
import { papyrusLabel, sizeLabel } from "@/core/product"
import { ArtworkPhoto } from "@/features/catalog/components/artwork-photo"

import { cart } from "../cart-store"
import { QuantityStepper } from "./quantity-stepper"

export function CartLineItem({ line, product, size, total }: PricedLine) {
  const key = lineKey(line)
  return (
    <li className="flex gap-4 py-6 sm:gap-6">
      <div className="relative size-24 shrink-0 overflow-hidden rounded-md border sm:size-28">
        <ArtworkPhoto product={product} sizes="7rem" />
      </div>
      <div className="flex grow flex-col gap-4">
        <div className="flex justify-between gap-4">
          <div>
            <h2 className="text-lg">
              <Link href={`/product/${product.slug}`} className="hover:underline">
                {product.name}
              </Link>
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {sizeLabel(size)}, {papyrusLabel[line.papyrus].toLowerCase()} papyrus
            </p>
            {line.cartoucheName ? (
              <p className="text-sm text-muted-foreground">
                Name: <bdi className="font-medium text-foreground">{line.cartoucheName}</bdi>
              </p>
            ) : null}
            <p className="text-sm text-muted-foreground">{formatMoney(size.price)} each</p>
          </div>
          <p className="font-medium tabular-nums">{formatMoney(total)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <QuantityStepper
            label={`Quantity of ${product.name}`}
            value={line.quantity}
            onChange={(quantity) => cart.setQuantity(key, quantity)}
          />
          <Button
            type="button"
            variant="ghost"
            className="-ms-2 px-2"
            aria-label={`Remove ${[product.name, sizeLabel(size), line.cartoucheName].filter(Boolean).join(", ")}`}
            onClick={() => cart.remove(key)}
          >
            <Trash2 />
            Remove
          </Button>
        </div>
      </div>
    </li>
  )
}
