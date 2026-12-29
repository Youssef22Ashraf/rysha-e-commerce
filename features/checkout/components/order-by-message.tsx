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

import { orderMessage } from "../order-message"

/** Until online payment opens, the customer sends the order as an Instagram message. */
export function OrderByMessage({ products }: { products: readonly Product[] }) {
  const lines = useCartLines()
  const messageRef = useRef<HTMLTextAreaElement>(null)

  if (lines === null) return <p className="text-muted-foreground">Opening your order…</p>

  const price = priceCart(lines, products)
  if (price.lines.length === 0) return <EmptyCart />

  const message = orderMessage(price)

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message)
      toast.success("Your order is copied")
    } catch {
      messageRef.current?.select()
      toast("Your browser did not allow copying. The text is selected, so you can copy it yourself.")
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
      <ol className="space-y-8">
        <li className="space-y-4">
          <h2 className="text-2xl">1. Copy your order</h2>
          <textarea
            ref={messageRef}
            readOnly
            aria-label="Your order"
            value={message}
            rows={message.split("\n").length}
            className="w-full resize-none rounded-md border bg-card p-4 text-sm leading-6"
          />
          <Button type="button" variant="outline" onClick={copyMessage}>
            <Copy />
            Copy order
          </Button>
        </li>
        <li className="space-y-4">
          <h2 className="text-2xl">2. Send it to us</h2>
          <p className="text-muted-foreground">
            Open our Instagram page, choose Message, and paste your order. We will reply with the delivery
            time and how to pay.
          </p>
          <InstagramButton>Open Instagram</InstagramButton>
        </li>
      </ol>
      <OrderSummary price={price} />
    </div>
  )
}
