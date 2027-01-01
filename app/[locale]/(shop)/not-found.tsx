import type { Metadata } from "next"

import { MessagePage } from "@/components/layout/message-page"
import { Link } from "@/components/link"
import { sharedText } from "@/components/text"
import { Button } from "@/components/ui/button"
import { getLocale, getText } from "@/lib/get-locale"

import { messageText } from "./text"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(messageText)).notFound }
}

export default async function NotFound() {
  const locale = await getLocale()
  const text = messageText[locale]
  return (
    <MessagePage sign="eye" title={text.notFoundTitle} text={text.notFoundText}>
      <Button asChild size="lg">
        <Link href="/shop">{sharedText[locale].seeAllPieces}</Link>
      </Button>
    </MessagePage>
  )
}
