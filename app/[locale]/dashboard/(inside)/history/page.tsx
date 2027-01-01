import type { Metadata } from "next"

import { pageNumber } from "@/features/dashboard/filters"
import { History } from "@/features/dashboard/history/components/history"
import { historyText } from "@/features/dashboard/history/text"
import { getText } from "@/lib/get-locale"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(historyText)).title }
}

export default async function HistoryPage({ searchParams }: PageProps<"/[locale]/dashboard/history">) {
  return <History page={pageNumber(await searchParams)} />
}
