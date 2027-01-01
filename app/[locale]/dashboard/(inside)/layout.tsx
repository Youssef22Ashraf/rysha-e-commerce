import { getFrame } from "@/features/dashboard/account/queries"
import { DashboardFrame } from "@/features/dashboard/components/frame"

/** The frame asks who is here, and so does every page by itself. */
export default async function InsideLayout({ children }: LayoutProps<"/[locale]/dashboard">) {
  const { person, isExample } = await getFrame()
  return (
    <DashboardFrame person={person} isExample={isExample}>
      {children}
    </DashboardFrame>
  )
}
