export const locales = ["en", "ar"] as const
export type Locale = (typeof locales)[number]

export const isLocale = (value: string): value is Locale => locales.some((locale) => locale === value)

/** Something that exists once in every language, such as a text. */
export type Translated<T> = Readonly<Record<Locale, T>>

/** The type check fails when the Arabic texts miss something that the English texts have, or add something. */
export const translated = <T>(texts: { readonly en: T; readonly ar: NoInfer<T> }): Translated<T> => texts

/** What stands between the parts of a list. */
export const comma = translated({ en: ", ", ar: "، " })

const arabicNumbers = new Intl.PluralRules("ar")

interface ArabicWords {
  readonly none: string
  readonly one: string
  readonly two: string
  /** From 3 to 10. */
  readonly few: (count: number) => string
  /** From 11 on. */
  readonly many: (count: number) => string
}

/** Arabic has its own words for one thing and for two, and another form from 11 on. */
export function countInArabic(count: number, { none, one, two, few, many }: ArabicWords): string {
  switch (arabicNumbers.select(count)) {
    case "zero":
      return none
    case "one":
      return one
    case "two":
      return two
    case "few":
      return few(count)
    default:
      return many(count)
  }
}
