import { addressIn, type Page } from "./pages"

/*
 * SITE_URL is the public address, such as https://example.com. It is set only in production, once customers
 * may find the shop. Without it, every page asks search engines to stay away.
 */
const publicAddress = process.env.SITE_URL
const previewHost = process.env.VERCEL_URL

export const isPublic = Boolean(publicAddress)

export const siteUrl = new URL(
  publicAddress || (previewHost ? `https://${previewHost}` : "http://localhost:3000"),
)

export const absoluteUrl = (path: string): string => new URL(path, siteUrl).href

/** One page in every language, for search engines. Who reads neither language gets the English page. */
export function languagesOf(page: Page) {
  const english = absoluteUrl(addressIn("en", page))
  return { en: english, ar: absoluteUrl(addressIn("ar", page)), "x-default": english }
}
