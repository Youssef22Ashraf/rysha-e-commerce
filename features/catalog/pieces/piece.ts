import { translated, type Translated } from "@/core/locale"
import { usd } from "@/core/money"
import type { AtLeastOne, MorePhoto, Photo, Product, ProductSize } from "@/core/product"

type InBothLanguages<T, Words extends keyof T> = Omit<T, Words> & {
  readonly [Word in Words]: Translated<string>
}

export type PiecePhoto = InBothLanguages<Photo, "alt">
export type MorePiecePhoto = InBothLanguages<MorePhoto, "alt" | "caption">

/** A piece as it is written down here, in both languages at once. */
export interface Piece extends Omit<
  Product,
  "name" | "description" | "artist" | "papyrus" | "photo" | "morePhotos"
> {
  readonly text: Translated<Pick<Product, "name" | "description">>
  readonly photo?: PiecePhoto
  readonly morePhotos?: readonly MorePiecePhoto[]
  /** Other names of the piece, and what people buy it for. Only the search uses them. */
  readonly searchWords?: string
}

export const artist = translated({ en: "Ashraf Youssef", ar: "أشرف يوسف" })

const size = (widthCm: number, heightCm: number, cents: number): ProductSize => ({
  id: `${Math.min(widthCm, heightCm)}x${Math.max(widthCm, heightCm)}`,
  widthCm,
  heightCm,
  price: usd(cents),
})

/** Sample prices in cents, for 20 × 30, 30 × 40, 60 × 70 and 70 × 100 cm. */
type SamplePrices = readonly [small: number, medium: number, large: number, huge: number]

/** The sizes that the workshop makes. */
export const upright = ([small, medium, large, huge]: SamplePrices): AtLeastOne<ProductSize> => [
  size(20, 30, small),
  size(30, 40, medium),
  size(60, 70, large),
  size(70, 100, huge),
]

/** The same sizes for a picture that is wider than it is high. */
export const across = ([small, medium, large, huge]: SamplePrices): AtLeastOne<ProductSize> => [
  size(30, 20, small),
  size(40, 30, medium),
  size(70, 60, large),
  size(100, 70, huge),
]

/** As high as a door. Only a picture that is twice as high as it is wide fits on it. */
export const asHighAsADoor = (cents: number): ProductSize => size(100, 200, cents)
