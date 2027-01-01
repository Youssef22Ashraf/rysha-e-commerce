import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { can } from "@/core/permissions"
import { getMe } from "@/features/dashboard/account/queries"
import { Overview } from "@/features/dashboard/overview/components/overview"
import { overviewText } from "@/features/dashboard/overview/text"
import { getLocale, getText } from "@/lib/get-locale"
import { addressIn } from "@/lib/pages"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(overviewText)).title }
}

/** The first page for everybody: the numbers for owners, the orders for the staff, and the work for artists. */
export default async function DashboardPage({ searchParams }: PageProps<"/[locale]/dashboard">) {
  const { role } = await getMe()
  if (!can(role, "reports.see")) {
    redirect(addressIn(await getLocale(), can(role, "orders.see") ? "/dashboard/orders" : "/dashboard/work"))
  }
  return <Overview choices={await searchParams} />
}
