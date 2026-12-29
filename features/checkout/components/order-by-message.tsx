"use client"

import { Copy } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { InstagramButton } from "@/components/instagram-button"
import { Button } from "@/components/ui/button"
import { priceCart } from "@/core/pricing"
import type { Product } from "@/core/product"
import { useCartLines } from "@/features/cart/cart-store"
import { EmptyCart } from "@/features/cart/components/empty-cart"
import { useLocale } from "@/lib/use-locale"

import { orderMessage } from "../order-message"
import { checkoutText } from "../text"
import { OrderSheet } from "./order-sheet"

/** Until online payment opens, the customer sends the order as an Instagram message. */
export function OrderByMessage({ products }: { products: readonly Product[] }) {
  const locale = useLocale()
  const text = checkoutText[locale]
  const lines = useCartLines()
  const [canCopy, setCanCopy] = useState(true)

  if (lines === null) return <p className="text-muted-foreground">{text.opening}</p>

  const price = priceCart(lines, products)
  if (price.lines.length === 0) return <EmptyCart />

  const message = orderMessage(price, locale)

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message)
      toast.success(text.copied)
    } catch {
      setCanCopy(false)
    }
  }

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[1fr_22rem]">
      <OrderSheet price={price} />
      <ol className="space-y-10">
        <li className="space-y-4">
          <h2 className="text-2xl">{text.copyStep}</h2>
          <p className="text-muted-foreground">{canCopy ? text.howToCopy : text.copyByHand}</p>
          {canCopy ? (
            <Button type="button" variant="outline" onClick={copyMessage}>
              <Copy />
              {text.copy}
            </Button>
          ) : (
            <textarea
              readOnly
              autoFocus
              aria-label={text.yourOrder}
              value={message}
              rows={message.split("\n").length}
              onFocus={(event) => event.target.select()}
              className="w-full resize-none rounded-md border bg-card p-4 text-sm leading-6"
            />
          )}
        </li>
        <li className="space-y-4">
          <h2 className="text-2xl">{text.sendStep}</h2>
          <p className="text-muted-foreground">{text.howToSend}</p>
          <InstagramButton>{text.openInstagram}</InstagramButton>
        </li>
      </ol>
    </div>
  )
}
