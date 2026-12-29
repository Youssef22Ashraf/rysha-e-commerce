"use client"

import type { ReactNode } from "react"

import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { lineKey } from "@/core/cart"
import { priceCart } from "@/core/pricing"
import type { Product } from "@/core/product"
import { useText } from "@/lib/use-locale"

import { cart, useCartLines } from "../cart-store"
import { cartText } from "../text"
import { CartLineItem } from "./cart-line-item"
import { EmptyCart } from "./empty-cart"
import { OrderSummary } from "./order-summary"

interface CartViewProps {
  products: readonly Product[]
  /** Shown under the pieces. */
  children?: ReactNode
}

export function CartView({ products, children }: CartViewProps) {
  const lines = useCartLines()
  const text = useText(cartText)

  if (lines === null) return <p className="text-muted-foreground">{text.opening}</p>
  if (lines.length === 0) return <EmptyCart />

  const price = priceCart(lines, products)

  return (
    // The summary sits next to the pieces when there is room, so the same view fits the page and the drawer.
    <div className="@container">
      <div className="grid gap-8 @3xl:grid-cols-[1fr_22rem] @3xl:gap-14">
        <div>
          {price.unavailable.length > 0 ? (
            <div role="status" className="mb-4 rounded-md bg-accent p-4 text-sm">
              <p>{text.unavailable}</p>
              <Button
                type="button"
                variant="outline"
                className="mt-3"
                onClick={() => price.unavailable.forEach((line) => cart.remove(lineKey(line)))}
              >
                {text.removeUnavailable}
              </Button>
            </div>
          ) : null}
          <ul className="divide-y border-y">
            {price.lines.map((item) => (
              <CartLineItem key={lineKey(item.line)} {...item} />
            ))}
          </ul>
          {children}
        </div>
        {price.lines.length > 0 ? (
          <OrderSummary price={price}>
            <Button asChild size="lg" className="w-full">
              <Link href="/checkout">{text.continue}</Link>
            </Button>
          </OrderSummary>
        ) : null}
      </div>
    </div>
  )
}
