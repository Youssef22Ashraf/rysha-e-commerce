import type { Metadata } from "next"

import { InstagramButton } from "@/components/instagram-button"
import { site } from "@/lib/site"

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask Rysha about a piece, a custom order or delivery.",
}

export default function ContactPage() {
  return (
    <div className="page-width py-12 md:py-20">
      <h1 className="text-4xl md:text-5xl">Contact us</h1>
      <p className="mt-6 max-w-prose text-lg text-muted-foreground">
        Ask about a piece, a custom order or delivery. We answer messages on Instagram at{" "}
        {site.instagram.handle}.
      </p>
      <InstagramButton size="lg" className="mt-8" />
    </div>
  )
}
