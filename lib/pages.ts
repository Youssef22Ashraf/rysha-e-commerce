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

/** A page, and maybe the choices of the visitor, such as ?size=30x40. */
export type PageAddress = Page | `${Page}?${string}`

/** English pages have the short address: /shop in English is /ar/shop in Arabic. */
export const addressIn = (locale: Locale, page: PageAddress): string =>
  locale === "en" ? page : `/${locale}${page.replace(/^\/(?=$|\?)/, "")}`

const languagePart = new RegExp(`^/(?:${locales.join("|")})(?=/|$)`)

/** The page of an address, without its language. */
export const pageOf = (pathname: string): string => pathname.replace(languagePart, "") || "/"
