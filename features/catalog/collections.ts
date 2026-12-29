import { translated, type Locale, type Translated } from "@/core/locale"
import type { CollectionSlug } from "@/core/product"

interface CollectionText {
  readonly name: string
  readonly description: string
}

export interface Collection extends CollectionText {
  readonly slug: CollectionSlug
}

const texts: Record<CollectionSlug, Translated<CollectionText>> = {
  pharaonic: translated({
    en: { name: "Pharaonic art", description: "Ancient Egyptian symbols and hieroglyphs on papyrus." },
    ar: { name: "الفن الفرعوني", description: "رموز مصرية قديمة وكتابة هيروغليفية على البردي." },
  }),
  islamic: translated({
    en: { name: "Islamic art", description: "Quran verses and Arabic calligraphy on papyrus." },
    ar: { name: "الفن الإسلامي", description: "آيات قرآنية وخط عربي على البردي." },
  }),
}

export const collectionSlugs = ["pharaonic", "islamic"] as const satisfies readonly CollectionSlug[]

export const collectionsIn = (locale: Locale): readonly Collection[] =>
  collectionSlugs.map((slug) => ({ slug, ...texts[slug][locale] }))
