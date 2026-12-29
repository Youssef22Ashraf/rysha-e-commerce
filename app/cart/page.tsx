import type { Metadata } from "next"

import { CartView } from "@/features/cart/components/cart-view"
import { getProducts } from "@/features/catalog/queries"

export const metadata: Metadata = { title: "Your cart", robots: { index: false } }

export default async function CartPage() {
  return (
    <div className="page-width py-12">
      <h1 className="mb-8 text-3xl md:text-4xl">Your cart</h1>
      <CartView products={await getProducts()} />
    </div>
  )
}
