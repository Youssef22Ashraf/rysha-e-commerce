import { locales, type Locale } from "@/core/locale"

type StaticPage =
  | "/about"
  | "/cart"
  | "/checkout"
  | "/contact"
  | "/custom"
  | "/faq"
  | "/how-papyrus-is-made"
  | "/name-in-hieroglyphs"
  | "/shop"

/** The pages of the shop, without a language. Every page exists in every language. */
export type Page = "/" | StaticPage | `/collections/${string}` | `/product/${string}`

/** Next.js knows which pages exist. This line fails the type check when one of the pages above does not. */
export type PageFile = PageProps<`/[locale]${StaticPage}`>

/** The pages for the people who run the shop. They are in no menu, no sitemap and no search engine. */
export type DashboardPage = "/dashboard" | `/dashboard/${string}`

/** A page, and maybe the choices of the visitor, such as ?size=30x40, or a place on the page, such as #search. */
export type PageAddress = Page | DashboardPage | `${Page | DashboardPage}${"?" | "#"}${string}`

/** The words of a search are in the address of the shop: /shop?q=lotus. */
export const SEARCH_PARAM = "q"

/** The search field of the shop is at /shop#search. */
export const SEARCH_FIELD = "search"

/** English pages have the short address: /shop in English is /ar/shop in Arabic. */
export const addressIn = (locale: Locale, page: PageAddress): string =>
  locale === "en" ? page : `/${locale}${page.replace(/^\/(?=$|[?#])/, "")}`

const languagePart = new RegExp(`^/(?:${locales.join("|")})(?=/|$)`)

/** The page of an address, without its language. */
export const pageOf = (pathname: string): string => pathname.replace(languagePart, "") || "/"
