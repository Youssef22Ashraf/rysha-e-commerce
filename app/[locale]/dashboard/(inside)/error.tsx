"use client"

import { MessagePage } from "@/components/layout/message-page"
import { Button } from "@/components/ui/button"
import { dashboardText } from "@/features/dashboard/text"
import { useText } from "@/lib/use-locale"

export default function DashboardError({ retry }: { retry: () => void }) {
  const text = useText(dashboardText)
  return (
    <MessagePage sign="scarab" title={text.errorTitle} text={text.errorText}>
      <Button type="button" onClick={() => retry()}>
        {text.tryAgain}
      </Button>
    </MessagePage>
  )
}
