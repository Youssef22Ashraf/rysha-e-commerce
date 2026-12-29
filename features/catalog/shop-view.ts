import { sizeLabel, subjectLabel, type Product } from "@/core/product"
import {
  filterProducts,
  noFilter,
  priceRanges,
  sortProducts,
  type FilterName,
  type FoundProduct,
  type ProductFilter,
} from "@/core/product-filter"

import { collections } from "./collections"
import { readShopAddress, type SearchParams, type ShopChoice } from "./shop-address"

export interface FilterOption {
  readonly value: string
  readonly label: string
  /** How many pieces this option shows, together with the choices in the other groups. */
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

export function getShopView(products: readonly Product[], params: SearchParams): ShopView {
  const everything = getGroups(products, noFilter)
  const choice = readShopAddress(params, valuesOf(everything))
  return {
    choice,
    groups: getGroups(products, choice.filter),
    products: sortProducts(filterProducts(products, choice.filter), choice.sort),
  }
}

function getGroups(products: readonly Product[], filter: ProductFilter): FilterGroup[] {
  const count = (chosen: ProductFilter) => filterProducts(products, chosen).length

  /** Leaves out options that no piece has. */
  const group = (name: FilterName, label: string, options: readonly Omit<FilterOption, "count">[]) => ({
    name,
    label,
    options: options
      .filter(({ value }) => count({ ...noFilter, [name]: [value] }) > 0)
      .map((option) => ({ ...option, count: count({ ...filter, [name]: [option.value] }) })),
  })

  const sizes = new Map(products.flatMap((product) => product.sizes.map((size) => [size.id, size])))
  const smallestFirst = [...sizes.values()].sort((a, b) => a.widthCm * a.heightCm - b.widthCm * b.heightCm)

  return [
    group(
      "collection",
      "Collection",
      collections.map(({ slug, name }) => ({ value: slug, label: name })),
    ),
    group(
      "subject",
      "Subject",
      Object.entries(subjectLabel).map(([value, label]) => ({ value, label })),
    ),
    group(
      "size",
      "Size",
      smallestFirst.map((size) => ({ value: size.id, label: sizeLabel(size) })),
    ),
    group(
      "price",
      "Price",
      priceRanges.map(({ id, label }) => ({ value: id, label })),
    ),
  ]
}

function valuesOf(groups: readonly FilterGroup[]): ProductFilter {
  const values = groups.map(({ name, options }) => [name, options.map(({ value }) => value)] as const)
  return { ...noFilter, ...Object.fromEntries(values) }
}
