import { notFound } from "next/navigation"

import { getEntrance } from "@/features/dashboard/account/queries"

/** A shop without a database has no dashboard, so its addresses do not exist. */
export default async function OpenLayout({ children }: LayoutProps<"/[locale]/dashboard">) {
  const { exists } = await getEntrance()
  if (!exists) notFound()
  return children
}
