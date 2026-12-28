import { useSearchParams } from "next/navigation"

import type { AtLeastOne, ProductSize } from "@/core/product"

/**
 * The chosen size is part of the page address, so a link can open a piece in the right size.
 * Pages are built before anyone visits, so a component that uses this needs `Suspense` around it.
 */
export function useChosenSize(sizes: AtLeastOne<ProductSize>) {
  const requested = useSearchParams().get("size")
  const size = sizes.find(({ id }) => id === requested) ?? sizes[0]
  const choose = (id: string) => window.history.replaceState(null, "", `?size=${id}`)
  return [size, choose] as const
}
