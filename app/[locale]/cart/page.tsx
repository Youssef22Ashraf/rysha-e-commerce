import type { Metadata } from "next"

import { Link } from "@/components/link"
import { CartView } from "@/features/cart/components/cart-view"
import { cartText } from "@/features/cart/text"
import { getProducts } from "@/features/catalog/queries"
import { getText } from "@/lib/get-locale"
import { pageMetadata } from "@/lib/metadata"

export async function generateMetadata(): Promise<Metadata> {
  const { title } = await getText(cartText)
  return { ...(await pageMetadata("/cart", { title })), robots: { index: false } }
}

export default async function CartPage() {
  const text = await getText(cartText)
  return (
    <div className="page-width py-14">
      <h1 className="mb-8">{text.title}</h1>
      <CartView products={await getProducts()}>
        <Link href="/shop" className="mt-6 inline-block py-2 font-medium text-link">
          {text.keepShopping}
        </Link>
      </CartView>
    </div>
  )
}
