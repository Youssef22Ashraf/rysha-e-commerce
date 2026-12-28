import type { CollectionSlug } from "@/core/product"

export interface Collection {
  readonly slug: CollectionSlug
  readonly name: string
  readonly description: string
}

export const collections: readonly Collection[] = [
  {
    slug: "pharaonic",
    name: "Pharaonic art",
    description: "Ancient Egyptian symbols and hieroglyphs on papyrus.",
  },
  {
    slug: "islamic",
    name: "Islamic art",
    description: "Quran verses and Arabic calligraphy on papyrus.",
  },
]
