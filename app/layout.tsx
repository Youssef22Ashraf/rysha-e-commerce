import type { Metadata, Viewport } from "next"
import { Almarai, Inter, Playfair_Display } from "next/font/google"

import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { Toaster } from "@/components/ui/toaster"
import { CartLink } from "@/features/cart/components/cart-link"
import { shareCard } from "@/lib/metadata"
import { site } from "@/lib/site"
import { isPublic, siteUrl } from "@/lib/site-url"
import { cn } from "@/lib/utils"

import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" })
const almarai = Almarai({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-almarai" })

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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn(inter.variable, playfair.variable, almarai.variable)}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <a
          href="#content"
          className="sr-only z-50 rounded-md bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <SiteHeader actions={<CartLink />} />
        <main id="content" className="grow">
          {children}
        </main>
        <SiteFooter />
        <Toaster />
      </body>
    </html>
  )
}
