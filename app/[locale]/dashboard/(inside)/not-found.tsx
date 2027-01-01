import { MessagePage } from "@/components/layout/message-page"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { dashboardText } from "@/features/dashboard/text"
import { getText } from "@/lib/get-locale"

export default async function DashboardNotFound() {
  const text = await getText(dashboardText)
  return (
    <MessagePage sign="eye" title={text.notFoundTitle} text={text.notFoundText}>
      <Button asChild>
        <Link href="/dashboard">{text.toStart}</Link>
      </Button>
    </MessagePage>
  )
}
