import { notFound } from "next/navigation"
import { locale } from "next/root-params"

import { isLocale, type Locale, type Translated } from "@/core/locale"

/** The language of the page. This one is for Server Components, and `use-locale.ts` is for Client Components. */
export async function getLocale(): Promise<Locale> {
  const value = await locale()
  if (!isLocale(value)) notFound()
  return value
}

export const getText = async <T>(text: Translated<T>): Promise<T> => text[await getLocale()]
