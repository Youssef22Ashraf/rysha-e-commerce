export const locales = ["en", "ar"] as const
export type Locale = (typeof locales)[number]

export const isLocale = (value: string): value is Locale => locales.some((locale) => locale === value)

/** Something that exists once in every language, such as a text. */
export type Translated<T> = Readonly<Record<Locale, T>>

/** The type check fails when the Arabic texts miss something that the English texts have, or add something. */
export const translated = <T>(texts: { readonly en: T; readonly ar: NoInfer<T> }): Translated<T> => texts

/** What stands between the parts of a list. */
export const comma = translated({ en: ", ", ar: "، " })

/** 1,140 in both languages, as everywhere in the shop. */
export const withCommas = (count: number): string => count.toLocaleString("en-US")

const arabicNumbers = new Intl.PluralRules("ar")

interface ArabicWords {
  readonly none: string
  readonly one: string
  readonly two: string
  /** From 3 to 10. */
  readonly few: (count: string) => string
  /** From 11 to 99, and from 111 to 199, and so on. */
  readonly many: (count: string) => string
  /** Exactly one hundred, two hundred and so on, and the two numbers after them. */
  readonly hundreds: (count: string) => string
}

/** Arabic has its own words for one thing and for two, and other forms from 3, from 11 and from 100 on. */
export function countInArabic(count: number, { none, one, two, few, many, hundreds }: ArabicWords): string {
  switch (arabicNumbers.select(count)) {
    case "zero":
      return none
    case "one":
      return one
    case "two":
      return two
    case "few":
      return few(withCommas(count))
    case "many":
      return many(withCommas(count))
    default:
      return hundreds(withCommas(count))
  }
}
