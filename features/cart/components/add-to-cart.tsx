"use client"

import { Suspense } from "react"

import { useChosenSize } from "@/features/catalog/use-chosen-size"

import { AddToCartForm, type AddToCartFormProps } from "./add-to-cart-form"

type AddToCartProps = Pick<AddToCartFormProps, "product">

export function AddToCart({ product }: AddToCartProps) {
  return (
    <Suspense fallback={<AddToCartForm product={product} size={product.sizes[0]} />}>
      <AddToCartInChosenSize product={product} />
    </Suspense>
  )
}

function AddToCartInChosenSize({ product }: AddToCartProps) {
  const [size, chooseSize] = useChosenSize(product.sizes)
  return <AddToCartForm product={product} size={size} onSizeChange={chooseSize} />
}
