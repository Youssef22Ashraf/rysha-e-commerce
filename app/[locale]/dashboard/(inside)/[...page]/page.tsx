import { notFound } from "next/navigation"

/** Every address of the dashboard without a page of its own ends here, inside the frame with the menu. */
export default function UnknownDashboardPage() {
  notFound()
}
