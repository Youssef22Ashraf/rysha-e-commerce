import type { Metadata } from "next"

import { InstagramButton } from "@/components/instagram-button"
import { MessagePage } from "@/components/layout/message-page"
import { getText } from "@/lib/get-locale"
import { pageMetadata } from "@/lib/metadata"

import { contactText } from "./text"

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = await getText(contactText)
  return pageMetadata("/contact", { title, description })
}

export default async function ContactPage() {
  const { heading, text } = await getText(contactText)
  return (
    <MessagePage sign="papyrusRoll" title={heading} text={text}>
      <InstagramButton size="lg" />
    </MessagePage>
  )
}
