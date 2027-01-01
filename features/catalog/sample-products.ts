import type { Locale, Translated } from "@/core/locale"
import type { Product } from "@/core/product"
import { search, type SearchResult } from "@/core/search"

import { islamicPieces } from "./pieces/islamic"
import { pharaonicPieces } from "./pieces/pharaonic"
import { artist, type Piece } from "./pieces/piece"
import { searchTextOf } from "./search-words"

/** The two arts take turns, so neither of them hides the other. */
function takeTurns(...groups: readonly (readonly Piece[])[]): readonly Piece[] {
  const longest = Math.max(...groups.map(({ length }) => length))
  return Array.from({ length: longest }, (_, turn) => groups.flatMap((group) => group[turn] ?? [])).flat()
}

/** Sample prices. The real ones come from the price sheet, and this file is replaced by the database. */
const pieces = takeTurns(islamicPieces, pharaonicPieces)

export const sampleSlugs: readonly string[] = pieces.map(({ slug }) => slug)

const inLanguage = <Words extends { readonly alt: Translated<string> }>(words: Words, locale: Locale) => ({
  ...words,
  alt: words.alt[locale],
})

export const sampleProducts = (locale: Locale): readonly Product[] =>
  pieces.map(
    ({ slug, text, collection, subject, sizes, hasCartouche, photo, morePhotos, isNew, isFeatured }) => ({
      slug,
      ...text[locale],
      collection,
      subject,
      artist: artist[locale],
      sizes,
      papyrus: ["natural", "aged"],
      hasCartouche,
      photo: photo && inLanguage(photo, locale),
      morePhotos: morePhotos?.map((more) => ({ ...inLanguage(more, locale), caption: more.caption[locale] })),
      isNew,
      isFeatured,
    }),
  )

const searchTexts = pieces.map((piece) => ({ slug: piece.slug, ...searchTextOf({ ...piece, artist }) }))

/** The best match comes first. */
export function searchSamples(words: string, locale: Locale): SearchResult<Product> {
  const products = sampleProducts(locale)
  const { found, hasAllWords } = search(searchTexts, words)
  return {
    found: found.flatMap(({ slug }) => products.filter((product) => product.slug === slug)),
    hasAllWords,
  }
}
