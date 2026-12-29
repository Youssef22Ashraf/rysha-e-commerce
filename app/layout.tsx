import type { Metadata, Viewport } from "next"
import { Hepta_Slab, IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google"

import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { Toaster } from "@/components/ui/toaster"
import { CartLink } from "@/features/cart/components/cart-link"
import { shareCard } from "@/lib/metadata"
import { site } from "@/lib/site"
import { isPublic, siteUrl } from "@/lib/site-url"
import { cn } from "@/lib/utils"

import "./globals.css"

const hepta = Hepta_Slab({ subsets: ["latin"], weight: "500", variable: "--font-hepta" })
const plex = IBM_Plex_Sans({ subsets: ["latin"], variable: "--font-plex" })
// Only a few words are in Arabic, so a page downloads this font when it needs it.
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: "500",
  preload: false,
  variable: "--font-plex-arabic",
})

export const metadata: Metadata = {
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  metadataBase: siteUrl,
  // Each page is its own main address, whatever filters or sizes follow the question mark.
  alternates: { canonical: "./" },
  openGraph: shareCard,
  robots: isPublic ? undefined : { index: false, follow: false },
}

export const viewport: Viewport = { themeColor: "#521b16" }

export default function RootLayout({ children, drawer }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn(hepta.variable, plex.variable, plexArabic.variable)}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <a
          href="#content"
          className="sr-only z-50 rounded-md bg-ochre px-4 py-3 font-medium text-ink focus:not-sr-only focus:absolute focus:start-3 focus:top-3"
        >
          Skip to content
        </a>
        <SiteHeader actions={<CartLink />} />
        <main id="content" className="grow">
          {children}
        </main>
        <SiteFooter />
        {drawer}
        <Toaster />
      </body>
    </html>
  )
}
