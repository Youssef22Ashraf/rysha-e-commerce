import type { Metadata, Viewport } from "next"
import { Hepta_Slab, IBM_Plex_Sans } from "next/font/google"
import localFont from "next/font/local"

import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { sharedText } from "@/components/text"
import { Toaster } from "@/components/ui/toaster"
import { locales } from "@/core/locale"
import { CartLink } from "@/features/cart/components/cart-link"
import { getLocale, getText } from "@/lib/get-locale"
import { siteText } from "@/lib/site"
import { isPublic, siteUrl } from "@/lib/site-url"
import { themeScript } from "@/lib/theme"
import { cn } from "@/lib/utils"

import "../globals.css"

const hepta = Hepta_Slab({ subsets: ["latin"], weight: "500", variable: "--font-hepta" })
const plex = IBM_Plex_Sans({ subsets: ["latin"], variable: "--font-plex" })

// These two have only Arabic letters, and a page downloads them when it has such letters. Everything else on an
// Arabic page, such as numbers, comes from the two fonts above. See app/fonts/README.md.
const arabicHeading = localFont({
  src: "../fonts/arabic-heading.woff2",
  weight: "500",
  variable: "--font-arabic-heading",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0600-06FF" }],
})
const arabicText = localFont({
  src: [
    { path: "../fonts/arabic-text.woff2", weight: "400" },
    { path: "../fonts/arabic-text-medium.woff2", weight: "500" },
  ],
  variable: "--font-arabic-text",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0600-06FF" }],
})

export async function generateMetadata(): Promise<Metadata> {
  const { name, title, description } = await getText(siteText)
  return {
    title: { default: title, template: `%s | ${name}` },
    description,
    metadataBase: siteUrl,
    robots: isPublic ? undefined : { index: false, follow: false },
  }
}

export const viewport: Viewport = { themeColor: "#521b16" }

export const generateStaticParams = () => locales.map((locale) => ({ locale }))

export default async function RootLayout({ children, drawer }: LayoutProps<"/[locale]">) {
  const locale = await getLocale()
  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={cn(hepta.variable, plex.variable, arabicHeading.variable, arabicText.variable)}
      // The script below adds the theme before React starts.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <a
          href="#content"
          className="sr-only z-50 rounded-md bg-ochre px-4 py-3 font-medium text-black focus:not-sr-only focus:absolute focus:start-3 focus:top-3"
        >
          {sharedText[locale].skipToContent}
        </a>
        <SiteHeader actions={<CartLink />} />
        <main id="content" className="grow">
          {children}
        </main>
        <SiteFooter />
        {drawer}
        <Toaster label={sharedText[locale].messages} />
      </body>
    </html>
  )
}
