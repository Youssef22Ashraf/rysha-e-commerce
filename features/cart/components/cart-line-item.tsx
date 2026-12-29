import { Trash2 } from "lucide-react"

import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { lineKey } from "@/core/cart"
import { comma } from "@/core/locale"
import { formatMoney } from "@/core/money"
import type { PricedLine } from "@/core/pricing"
import { ArtworkPhoto } from "@/features/catalog/components/artwork-photo"
import { pieceText } from "@/features/catalog/text"
import { useLocale } from "@/lib/use-locale"

import { cart } from "../cart-store"
import { cartText } from "../text"
import { QuantityStepper } from "./quantity-stepper"

export function CartLineItem({ line, product, size, total }: PricedLine) {
  const key = lineKey(line)
  const locale = useLocale()
  const text = cartText[locale]
  const sizeText = pieceText[locale].size(size)
  const list = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(comma[locale])
  return (
    <li className="flex gap-4 py-6 sm:gap-6">
      <div className="relative size-24 shrink-0 overflow-hidden rounded-md border sm:size-28">
        <ArtworkPhoto product={product} sizes="7rem" />
      </div>
      <div className="flex grow flex-col gap-4">
        {/* In a narrow cart, the price moves under the words. */}
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-2">
          <div className="grow basis-36">
            <h2 className="text-lg">
              <Link href={`/product/${product.slug}`} className="hover:underline">
                {product.name}
              </Link>
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {list(sizeText, pieceText[locale].papyrus[line.papyrus])}
            </p>
            {line.cartoucheName ? (
              <p className="text-sm text-muted-foreground">
                {text.name} <bdi className="font-medium text-foreground">{line.cartoucheName}</bdi>
              </p>
            ) : null}
            <p className="text-sm text-muted-foreground">{text.each(formatMoney(size.price, locale))}</p>
          </div>
          <p className="font-medium tabular-nums">{formatMoney(total, locale)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <QuantityStepper
            label={text.quantityOf(product.name)}
            value={line.quantity}
            onChange={(quantity) => cart.setQuantity(key, quantity)}
          />
          <Button
            type="button"
            variant="ghost"
            className="-ms-2 px-2"
            aria-label={`${text.remove} ${list(product.name, sizeText, line.cartoucheName)}`}
            onClick={() => cart.remove(key)}
          >
            <Trash2 />
            {text.remove}
          </Button>
        </div>
      </div>
    </li>
  )
}
