import type { Metadata } from "next"

import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { cartText } from "@/features/cart/text"
import { getProducts } from "@/features/catalog/queries"
import { OrderByMessage } from "@/features/checkout/components/order-by-message"
import { checkoutText } from "@/features/checkout/text"
import { getLocale, getText } from "@/lib/get-locale"
import { pageMetadata } from "@/lib/metadata"

export async function generateMetadata(): Promise<Metadata> {
  const { title } = await getText(checkoutText)
  return { ...(await pageMetadata("/checkout", { title })), robots: { index: false } }
}

export default async function CheckoutPage() {
  const locale = await getLocale()
  const { title, intro } = checkoutText[locale]
  return (
    <div className="page-width py-12">
      <Breadcrumbs parents={[{ name: cartText[locale].title, page: "/cart" }]} current={title} />
      <h1>{title}</h1>
      <p className="mt-5 mb-12 max-w-prose text-lg text-muted-foreground">{intro}</p>
      <OrderByMessage products={await getProducts()} />
    </div>
  )
}
