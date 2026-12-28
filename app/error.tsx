"use client"

import { MessagePage } from "@/components/layout/message-page"
import { Button } from "@/components/ui/button"
import { site } from "@/lib/site"

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <MessagePage
      sign="scarab"
      title="Something went wrong"
      text="This is our fault, not yours. Your cart is safe. Try again, or write to us."
    >
      <Button type="button" size="lg" onClick={() => retry()}>
        Try again
      </Button>
      <a
        href={site.instagram.url}
        target="_blank"
        rel="noopener noreferrer"
        className="py-2 font-medium text-link"
      >
        Message us on Instagram
      </a>
    </MessagePage>
  )
}
