import type { Metadata } from "next"
import Link from "next/link"

import { CartView } from "@/features/cart/components/cart-view"
import { getProducts } from "@/features/catalog/queries"

export const metadata: Metadata = { title: "Your cart", robots: { index: false } }

export default async function CartPage() {
  return (
    <div className="page-width py-14">
      <h1 className="mb-8">Your cart</h1>
      <CartView products={await getProducts()}>
        <Link href="/shop" className="mt-6 inline-block py-2 font-medium text-link">
          Keep shopping
        </Link>
      </CartView>
    </div>
  )
}
