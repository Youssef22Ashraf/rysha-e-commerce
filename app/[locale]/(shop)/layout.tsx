import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { sharedText } from "@/components/text"
import { CartLink } from "@/features/cart/components/cart-link"
import { getText } from "@/lib/get-locale"

/** What every page of the shop has around it. The dashboard has a layout of its own. */
export default async function ShopLayout({ children, drawer }: LayoutProps<"/[locale]">) {
  const { skipToContent } = await getText(sharedText)
  return (
    <>
      <a
        href="#content"
        className="sr-only z-50 rounded-md bg-ochre px-4 py-3 font-medium text-black focus:not-sr-only focus:absolute focus:start-3 focus:top-3"
      >
        {skipToContent}
      </a>
      <SiteHeader actions={<CartLink />} />
      <main id="content" className="grow">
        {children}
      </main>
      <SiteFooter />
      {drawer}
    </>
  )
}
