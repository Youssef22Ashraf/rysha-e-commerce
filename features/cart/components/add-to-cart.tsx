"use client"

import { Suspense } from "react"

import { useChosenSize } from "@/features/catalog/use-chosen-size"
import { useNameFromAddress } from "@/features/names/use-name-from-address"

import { AddToCartForm, type AddToCartFormProps } from "./add-to-cart-form"

type AddToCartProps = Pick<AddToCartFormProps, "product">

export function AddToCart({ product }: AddToCartProps) {
  return (
    <Suspense fallback={<AddToCartForm product={product} size={product.sizes[0]} />}>
      <AddToCartWithChoices product={product} />
    </Suspense>
  )
}

/** The address of the page can hold a size and a name. */
function AddToCartWithChoices({ product }: AddToCartProps) {
  const [size, chooseSize] = useChosenSize(product.sizes)
  return (
    <AddToCartForm
      product={product}
      size={size}
      onSizeChange={chooseSize}
      requestedName={useNameFromAddress()}
    />
  )
}
