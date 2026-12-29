import { useSearchParams } from "next/navigation"
import { useState } from "react"

import type { AtLeastOne, ProductSize } from "@/core/product"
import { changeAddress } from "@/lib/address"
import { usePage } from "@/lib/use-locale"

/**
 * The chosen size is part of the page address, so a link can open a piece in the right size.
 * Pages are built before anyone visits, so a component that uses this needs `Suspense` around it.
 */
export function useChosenSize(sizes: AtLeastOne<ProductSize>) {
  const requested = useSearchParams().get("size")
  const [shown, setShown] = useState(requested)
  // The cart slides over the page and has its own address. The size under it stays as it was.
  const isUnderCart = usePage() === "/cart"
  if (!isUnderCart && requested !== shown) setShown(requested)

  const size = sizes.find(({ id }) => id === shown) ?? sizes[0]
  const choose = (id: string) => changeAddress("size", id)
  return [size, choose] as const
}
