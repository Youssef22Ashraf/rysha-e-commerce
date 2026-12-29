import type { Metadata } from "next"

import { InstagramButton } from "@/components/instagram-button"
import { MessagePage } from "@/components/layout/message-page"
import { site } from "@/lib/site"

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask Rysha about a piece, a custom order or delivery.",
}

export default function ContactPage() {
  return (
    <MessagePage
      sign="papyrusRoll"
      title="Write to us"
      text={`Ask about a piece, a custom order or delivery. We answer messages on Instagram at ${site.instagram.handle}.`}
    >
      <InstagramButton size="lg" />
    </MessagePage>
  )
}
