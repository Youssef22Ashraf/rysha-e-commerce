import {
  filterNames,
  sortOrders,
  type FilterName,
  type ProductFilter,
  type SortOrder,
} from "@/core/product-filter"
import type { PageAddress } from "@/lib/pages"

/** What the visitor chose on the shop page. It lives in the page address, so it can be shared. */
export interface ShopChoice {
  readonly filter: ProductFilter
  readonly sort: SortOrder
}

export type SearchParams = Readonly<Record<string, string | string[] | undefined>>

/** Values that no piece has are ignored, so an old or edited link still opens the shop. */
export function readShopAddress(params: SearchParams, known: ProductFilter): ShopChoice {
  const chosen = (name: string) => [params[name] ?? []].flat()
  const pick = (name: FilterName) => known[name].filter((value) => chosen(name).includes(value))
  return {
    filter: {
      collection: pick("collection"),
      subject: pick("subject"),
      size: pick("size"),
      price: pick("price"),
    },
    sort: sortOrders.find((order) => chosen("sort").includes(order)) ?? "featured",
  }
}

export function shopAddress({ filter, sort }: ShopChoice): PageAddress {
  const params = new URLSearchParams()
  for (const name of filterNames) {
    for (const value of filter[name]) params.append(name, value)
  }
  if (sort !== "featured") params.set("sort", sort)
  return params.size > 0 ? `/shop?${params}` : "/shop"
}
