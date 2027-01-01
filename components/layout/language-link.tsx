"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

import { translated, type Locale } from "@/core/locale"
import { addressIn, SEARCH_FIELD, SEARCH_PARAM, type Page } from "@/lib/pages"
import { usePage, useText } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

const otherLanguage = translated<{ locale: Locale; name: string }>({
  en: { locale: "ar", name: "العربية" },
  ar: { locale: "en", name: "English" },
})

/** Leads to the same page in the other language, with the choices the visitor has made on it. */
export function LanguageLink() {
  return (
    <Suspense fallback={<OtherLanguage />}>
      <OtherLanguageWithChoices />
    </Suspense>
  )
}

function OtherLanguageWithChoices() {
  return <OtherLanguage choices={useSearchParams().toString()} />
}

function OtherLanguage({ choices }: { choices?: string }) {
  const { locale, name } = useText(otherLanguage)
  const page = usePage() as Page
  return (
    // The other language reads in the other direction, so this is a plain link that opens the page anew.
    <a
      href={addressIn(locale, choices ? `${page}?${choices}` : page)}
      lang={locale}
      hrefLang={locale}
      // The last choice can be a moment old, and then `choices` does not have it yet.
      onClick={({ currentTarget }) => {
        currentTarget.search = latestChoices()
        // The link of an invitation stands behind the #.
        currentTarget.hash = window.location.hash
      }}
      className={cn(
        "px-2 py-2 text-[0.9375rem] font-medium decoration-ochre decoration-2 underline-offset-8 hover:underline",
        // A font of the device, because nobody should download the Arabic letters for one word.
        locale === "ar" && "font-[family-name:system-ui]",
      )}
    >
      {name}
    </a>
  )
}

function latestChoices() {
  const choices = new URLSearchParams(window.location.search)
  // The words of a search reach the address last, after the pieces.
  const field = document.getElementById(SEARCH_FIELD)
  if (field instanceof HTMLInputElement) {
    if (field.value.trim()) choices.set(SEARCH_PARAM, field.value.trim())
    else choices.delete(SEARCH_PARAM)
  }
  return choices.toString()
}
