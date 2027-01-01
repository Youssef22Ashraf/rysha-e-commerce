import type { Metadata } from "next"

import { OrderList } from "@/features/dashboard/orders/components/order-list"
import { ordersText } from "@/features/dashboard/orders/text"
import { getText } from "@/lib/get-locale"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(ordersText)).title }
}

export default async function OrdersPage({ searchParams }: PageProps<"/[locale]/dashboard/orders">) {
  return <OrderList choices={await searchParams} />
}
