import { useParams, usePathname } from "next/navigation"

import type { Locale, Translated } from "@/core/locale"

import { pageOf } from "./pages"

/** The language of the page. This one is for Client Components, and `get-locale.ts` is for Server Components. */
export const useLocale = (): Locale => useParams<{ locale: Locale }>().locale

export const useText = <T>(text: Translated<T>): T => text[useLocale()]

/**
 * The page that is open, without its language. The path from Next.js is not the same everywhere: an English page
 * is built as /en/shop, but visitors see /shop.
 */
export const usePage = (): string => pageOf(usePathname())
