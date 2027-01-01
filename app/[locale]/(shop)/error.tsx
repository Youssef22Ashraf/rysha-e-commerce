"use client"

import { MessagePage } from "@/components/layout/message-page"
import { sharedText } from "@/components/text"
import { Button } from "@/components/ui/button"
import { instagram } from "@/lib/site"
import { useLocale } from "@/lib/use-locale"

import { messageText } from "./text"

export default function ErrorPage({ retry }: { retry: () => void }) {
  const locale = useLocale()
  const text = messageText[locale]
  return (
    <MessagePage sign="scarab" title={text.errorTitle} text={text.errorText}>
      <Button type="button" size="lg" onClick={() => retry()}>
        {text.tryAgain}
      </Button>
      <a
        href={instagram.url}
        target="_blank"
        rel="noopener noreferrer"
        className="py-2 font-medium text-link"
      >
        {sharedText[locale].messageUs}
      </a>
    </MessagePage>
  )
}
