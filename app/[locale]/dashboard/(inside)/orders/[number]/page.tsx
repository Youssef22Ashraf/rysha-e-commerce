import type { Metadata } from "next"

import { spokenNumber } from "@/core/order"
import { OrderPage } from "@/features/dashboard/orders/components/order-page"
import { orderText } from "@/features/dashboard/orders/text"
import { getText } from "@/lib/get-locale"

type Props = PageProps<"/[locale]/dashboard/orders/[number]">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { number } = await params
  return { title: (await getText(orderText)).title(spokenNumber(number)) }
}

export default async function OneOrderPage({ params }: Props) {
  return <OrderPage number={(await params).number} />
}
