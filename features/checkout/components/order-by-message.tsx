"use client"

import { Copy } from "lucide-react"
import { useRef } from "react"
import { toast } from "sonner"

import { InstagramButton } from "@/components/instagram-button"
import { Button } from "@/components/ui/button"
import { priceCart } from "@/core/pricing"
import type { Product } from "@/core/product"
import { useCartLines } from "@/features/cart/cart-store"
import { EmptyCart } from "@/features/cart/components/empty-cart"
import { OrderSummary } from "@/features/cart/components/order-summary"
import { useLocale } from "@/lib/use-locale"

import { orderMessage } from "../order-message"
import { checkoutText } from "../text"

/** Until online payment opens, the customer sends the order as an Instagram message. */
export function OrderByMessage({ products }: { products: readonly Product[] }) {
  const locale = useLocale()
  const text = checkoutText[locale]
  const lines = useCartLines()
  const messageRef = useRef<HTMLTextAreaElement>(null)

  if (lines === null) return <p className="text-muted-foreground">{text.opening}</p>

  const price = priceCart(lines, products)
  if (price.lines.length === 0) return <EmptyCart />

  const message = orderMessage(price, locale)

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message)
      toast.success(text.copied)
    } catch {
      messageRef.current?.select()
      toast(text.copyByHand)
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
      <ol className="space-y-8">
        <li className="space-y-4">
          <h2 className="text-2xl">{text.copyStep}</h2>
          <textarea
            ref={messageRef}
            readOnly
            aria-label={text.yourOrder}
            value={message}
            rows={message.split("\n").length}
            className="w-full resize-none rounded-md border bg-card p-4 text-sm leading-6"
          />
          <Button type="button" variant="outline" onClick={copyMessage}>
            <Copy />
            {text.copy}
          </Button>
        </li>
        <li className="space-y-4">
          <h2 className="text-2xl">{text.sendStep}</h2>
          <p className="text-muted-foreground">{text.howToSend}</p>
          <InstagramButton>{text.openInstagram}</InstagramButton>
        </li>
      </ol>
      <OrderSummary price={price} />
    </div>
  )
}
