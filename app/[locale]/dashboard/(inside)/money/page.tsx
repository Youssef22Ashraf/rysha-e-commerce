import type { Metadata } from "next"

import { Money } from "@/features/dashboard/money/components/money"
import { moneyText } from "@/features/dashboard/money/text"
import { getText } from "@/lib/get-locale"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(moneyText)).title }
}

export default async function MoneyPage({ searchParams }: PageProps<"/[locale]/dashboard/money">) {
  return <Money choices={await searchParams} />
}
