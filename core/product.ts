import type { Money } from "./money"

export type CollectionSlug = "pharaonic" | "islamic"
export type Papyrus = "natural" | "aged"

type AtLeastOne<T> = readonly [T, ...T[]]

export interface ProductSize {
  readonly id: string
  readonly widthCm: number
  readonly heightCm: number
  readonly price: Money
}

export interface Photo {
  readonly src: string
  readonly alt: string
}

export interface Product {
  readonly slug: string
  readonly name: string
  readonly description: string
  readonly collection: CollectionSlug
  readonly artist: string
  readonly sizes: AtLeastOne<ProductSize>
  readonly papyrus: AtLeastOne<Papyrus>
  /** Missing until the real piece has been photographed. */
  readonly photo?: Photo
  readonly isNew?: boolean
  readonly isFeatured?: boolean
}

export const lowestPrice = ({ sizes }: Pick<Product, "sizes">): Money =>
  sizes.reduce((lowest, { price }) => (price.amount < lowest.amount ? price : lowest), sizes[0].price)

export const sizeLabel = ({ widthCm, heightCm }: Pick<ProductSize, "widthCm" | "heightCm">): string =>
  `${widthCm} × ${heightCm} cm`

export const papyrusLabel: Record<Papyrus, string> = { natural: "Natural", aged: "Aged" }
