"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

import { AddToCartForm, type AddToCartFormProps } from "./add-to-cart-form"

type AddToCartProps = Pick<AddToCartFormProps, "product">

/** The chosen size is part of the page address, so a link can open a piece in the right size. */
export function AddToCart({ product }: AddToCartProps) {
  // Pages are built before anyone visits, so the address is first known in the browser.
  return (
    <Suspense fallback={<AddToCartForm product={product} size={product.sizes[0]} />}>
      <AddToCartFromAddress product={product} />
    </Suspense>
  )
}

function AddToCartFromAddress({ product }: AddToCartProps) {
  const requested = useSearchParams().get("size")
  return (
    <AddToCartForm
      product={product}
      size={product.sizes.find(({ id }) => id === requested) ?? product.sizes[0]}
      onSizeChange={(id) => window.history.replaceState(null, "", `?size=${id}`)}
    />
  )
}
