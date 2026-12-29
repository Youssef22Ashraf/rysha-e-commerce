import { compare, type Money } from "./money"

export type CollectionSlug = "pharaonic" | "islamic"
export type Subject = "names" | "symbols" | "sky" | "quran" | "faith"
export type Papyrus = "natural" | "aged"

export type AtLeastOne<T> = readonly [T, ...T[]]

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
  readonly subject: Subject
  readonly artist: string
  readonly sizes: AtLeastOne<ProductSize>
  readonly papyrus: AtLeastOne<Papyrus>
  /** The piece has an empty cartouche, and a name can be painted in it. */
  readonly hasCartouche?: boolean
  /** Missing until the real piece has been photographed. */
  readonly photo?: Photo
  readonly isNew?: boolean
  readonly isFeatured?: boolean
}

export const cheapestSize = (sizes: AtLeastOne<ProductSize>): ProductSize =>
  sizes.reduce((cheapest, size) => (compare(size.price, cheapest.price) < 0 ? size : cheapest))

export const sizeLabel = ({ widthCm, heightCm }: Pick<ProductSize, "widthCm" | "heightCm">): string =>
  `${widthCm} × ${heightCm} cm`

export const pieceCount = (count: number): string => (count === 1 ? "1 piece" : `${count} pieces`)

export const subjectLabel: Record<Subject, string> = {
  names: "Names and cartouches",
  symbols: "Symbols",
  sky: "Sky and zodiac",
  quran: "Quran verses",
  faith: "Words of faith",
}

export const papyrusLabel: Record<Papyrus, string> = { natural: "Natural", aged: "Aged" }
