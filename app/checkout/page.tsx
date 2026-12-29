import type { Metadata } from "next"

import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { getProducts } from "@/features/catalog/queries"
import { OrderByMessage } from "@/features/checkout/components/order-by-message"
import { pageLink } from "@/lib/links"

export const metadata: Metadata = { title: "Send your order", robots: { index: false } }

export default async function CheckoutPage() {
  return (
    <div className="page-width py-12">
      <Breadcrumbs parents={[pageLink("Your cart", "/cart")]} current="Send your order" />
      <h1>Send your order</h1>
      <p className="mt-5 mb-12 max-w-prose text-lg text-muted-foreground">
        You cannot pay on this site yet. Send us your order on Instagram instead. It takes a minute.
      </p>
      <OrderByMessage products={await getProducts()} />
    </div>
  )
}
