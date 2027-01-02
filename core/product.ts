import { compare, type Money } from "./money"

export type CollectionSlug = "pharaonic" | "islamic"
export type Subject = "names" | "symbols" | "sky" | "places" | "quran" | "faith"
export type Papyrus = "natural" | "aged"

export type AtLeastOne<T> = readonly [T, ...T[]]

export interface ProductSize {
  /** The short side comes first, so a piece that hangs across has the same sizes as one that hangs upright. */
  readonly id: string
  readonly widthCm: number
  readonly heightCm: number
  readonly price: Money
}

export interface Photo {
  readonly src: string
  /** Describes the photo to those who cannot see it. */
  readonly alt: string
  readonly width: number
  readonly height: number
  /** The photo shows a room with the piece in it, and not only the sheet. */
  readonly isRoom?: boolean
}

/** Another view of a piece: a part from nearby, or the same picture in other colours or on other papyrus. */
export interface MorePhoto extends Photo {
  readonly caption: string
  /** The size in which the piece has the shape of this photo, for example "100x200". */
  readonly sizeId?: string
  /** A short film without sound. The photo shows until it plays. */
  readonly film?: string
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
  /** The piece has an empty cartouche, and a name can go in it. */
  readonly hasCartouche?: boolean
  /** Missing until the real piece has been photographed. */
  readonly photo?: Photo
  readonly morePhotos?: readonly MorePhoto[]
  readonly isNew?: boolean
  readonly isFeatured?: boolean
}

/** Places in a row of pieces. All sheets are equally high there, so one that is wider than high needs two. */
export const placesOf = ({ photo }: Pick<Product, "photo">): 1 | 2 =>
  photo !== undefined && photo.width > photo.height ? 2 : 1

export const cheapestSize = (sizes: AtLeastOne<ProductSize>): ProductSize =>
  sizes.reduce((cheapest, size) => (compare(size.price, cheapest.price) < 0 ? size : cheapest))
