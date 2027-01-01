import type { Locale } from "@/core/locale"
import type { Product, Subject } from "@/core/product"
import {
  filterProducts,
  noFilter,
  priceRanges,
  sortProducts,
  type FilterName,
  type FoundProduct,
  type ProductFilter,
} from "@/core/product-filter"

import { collectionsIn } from "./collections"
import { readShopAddress, type SearchParams, type ShopChoice } from "./shop-address"
import { catalogText, pieceText } from "./text"

export interface FilterOption {
  readonly value: string
  readonly label: string
  /** How many pieces this option shows, together with the search and the choices in the other groups. */
  readonly count: number
}

export interface FilterGroup {
  readonly name: FilterName
  readonly label: string
  readonly options: readonly FilterOption[]
}

/** Everything the shop page shows for one address. */
export interface ShopView {
  readonly choice: ShopChoice
  readonly groups: readonly FilterGroup[]
  readonly products: readonly FoundProduct[]
}

interface ShopData {
  readonly all: readonly Product[]
  /** What the search found, the best match first. When no piece has all of the words, these come closest. */
  readonly found: readonly Product[]
  readonly params: SearchParams
  readonly locale: Locale
}

export function getShopView({ all, found, params, locale }: ShopData): ShopView {
  const groups = getGroups(all, all, noFilter, locale)
  const choice = readShopAddress(params, valuesOf(groups))
  return {
    choice,
    groups: getGroups(all, found, choice.filter, locale),
    products: sortProducts(filterProducts(found, choice.filter), choice.sort),
  }
}

function getGroups(
  all: readonly Product[],
  found: readonly Product[],
  filter: ProductFilter,
  locale: Locale,
): FilterGroup[] {
  const text = catalogText[locale]

  /** Leaves out options that no piece has. */
  const group = (name: FilterName, options: readonly Omit<FilterOption, "count">[]) => ({
    name,
    label: text.filter[name],
    options: options
      .filter(({ value }) => filterProducts(all, { ...noFilter, [name]: [value] }).length > 0)
      .map((option) => ({
        ...option,
        count: filterProducts(found, { ...filter, [name]: [option.value] }).length,
      })),
  })

  // A size has one name here, whether the piece hangs upright or across.
  const sizes = new Map(
    all.flatMap((product) =>
      product.sizes.map(({ id, widthCm, heightCm }) => [
        id,
        { widthCm: Math.min(widthCm, heightCm), heightCm: Math.max(widthCm, heightCm) },
      ]),
    ),
  )
  const smallestFirst = [...sizes].sort(([, a], [, b]) => a.widthCm * a.heightCm - b.widthCm * b.heightCm)

  return [
    group(
      "collection",
      collectionsIn(locale).map(({ slug, name }) => ({ value: slug, label: name })),
    ),
    group(
      "subject",
      subjects.map((subject) => ({ value: subject, label: text.subject[subject] })),
    ),
    group(
      "size",
      smallestFirst.map(([id, size]) => ({ value: id, label: pieceText[locale].size(size) })),
    ),
    group(
      "price",
      priceRanges.map(({ id }) => ({ value: id, label: text.priceRange[id] })),
    ),
  ]
}

/** In the order in which visitors see them. */
const subjects: readonly Subject[] = ["quran", "faith", "names", "symbols", "sky", "places"]

function valuesOf(groups: readonly FilterGroup[]): ProductFilter {
  const values = groups.map(({ name, options }) => [name, options.map(({ value }) => value)] as const)
  return { ...noFilter, ...Object.fromEntries(values) }
}
