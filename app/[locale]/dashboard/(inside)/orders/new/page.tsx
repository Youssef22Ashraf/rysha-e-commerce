import type { Metadata } from "next"

import { NewOrder } from "@/features/dashboard/orders/components/new-order"
import { newOrderText } from "@/features/dashboard/orders/text"
import { getText } from "@/lib/get-locale"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(newOrderText)).title }
}

export default function NewOrderPage() {
  return <NewOrder />
}
