import {
  filterNames,
  noFilter,
  sortOrders,
  type FilterName,
  type ProductFilter,
  type SortOrder,
} from "@/core/product-filter"
import { MAX_SEARCH_LENGTH } from "@/core/search"
import { SEARCH_PARAM, type PageAddress } from "@/lib/pages"

/** What the visitor chose on the shop page. It lives in the page address, so it can be shared. */
export interface ShopChoice {
  /** What the visitor is looking for. */
  readonly words: string
  readonly filter: ProductFilter
  readonly sort: SortOrder
}

export type SearchParams = Readonly<Record<string, string | string[] | undefined>>

const valuesIn = (params: SearchParams, name: string) => [params[name] ?? []].flat()

export const wordsIn = (params: SearchParams): string =>
  (valuesIn(params, SEARCH_PARAM)[0] ?? "").slice(0, MAX_SEARCH_LENGTH).trim()

/** Values that no piece has are ignored, so an old or edited link still opens the shop. */
export function readShopAddress(params: SearchParams, known: ProductFilter): ShopChoice {
  const pick = (name: FilterName) => known[name].filter((value) => valuesIn(params, name).includes(value))
  return {
    words: wordsIn(params),
    filter: {
      collection: pick("collection"),
      subject: pick("subject"),
      size: pick("size"),
      price: pick("price"),
    },
    sort: sortOrders.find((order) => valuesIn(params, "sort").includes(order)) ?? "featured",
  }
}

export function shopAddress({
  words,
  filter = noFilter,
  sort = "featured",
}: Partial<ShopChoice>): PageAddress {
  const params = new URLSearchParams()
  if (words) params.set(SEARCH_PARAM, words)
  for (const name of filterNames) {
    for (const value of filter[name]) params.append(name, value)
  }
  if (sort !== "featured") params.set("sort", sort)
  return params.size > 0 ? `/shop?${params}` : "/shop"
}
