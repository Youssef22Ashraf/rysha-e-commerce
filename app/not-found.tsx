import type { Metadata } from "next"
import Link from "next/link"

import { MessagePage } from "@/components/layout/message-page"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <MessagePage
      sign="eye"
      title="We could not find this page"
      text="The address may be wrong, or the piece may no longer be for sale."
    >
      <Button asChild size="lg">
        <Link href="/shop">See all pieces</Link>
      </Button>
    </MessagePage>
  )
}
