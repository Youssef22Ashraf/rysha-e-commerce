import { usd } from "@/core/money"
import type { Product, ProductSize } from "@/core/product"

const size = (widthCm: number, heightCm: number, cents: number): ProductSize => ({
  id: `${widthCm}x${heightCm}`,
  widthCm,
  heightCm,
  price: usd(cents),
})

const shared = { artist: "Ashraf Youssef", papyrus: ["natural", "aged"] } as const

/**
 * Sample prices. The real ones come from the price sheet, and this file is replaced by the database.
 */
export const sampleProducts: readonly Product[] = [
  {
    ...shared,
    slug: "pharaonic-cartouche-lotus",
    name: "Pharaonic Cartouche & Lotus",
    description:
      "A Pharaonic cartouche surrounded by lotus flowers, the ancient Egyptian symbol of rebirth and regeneration.",
    collection: "pharaonic",
    subject: "names",
    sizes: [size(20, 30, 49_99), size(30, 40, 69_99), size(40, 60, 89_99), size(70, 100, 129_99)],
    hasCartouche: true,
    photo: {
      src: "/products/pharaonic-cartouche-lotus.jpg",
      alt: "Framed papyrus with an empty cartouche ringed by hieroglyph letters, under a winged sun and between two lotus flowers",
    },
    isNew: true,
    isFeatured: true,
  },
  {
    ...shared,
    slug: "the-zodiac",
    name: "The Zodiac",
    description: "The ancient Egyptian zodiac, with its sky symbols and hieroglyphs arranged in a circle.",
    collection: "pharaonic",
    subject: "sky",
    sizes: [size(20, 30, 59_99), size(30, 40, 79_99), size(40, 60, 99_99), size(70, 100, 149_99)],
    isFeatured: true,
  },
  {
    ...shared,
    slug: "ankh-key-of-life",
    name: "Ankh (Key of Life)",
    description: "The Ankh, or Key of Life, is the hieroglyph for life and immortality.",
    collection: "pharaonic",
    subject: "symbols",
    sizes: [size(20, 30, 44_99), size(30, 40, 64_99), size(40, 60, 84_99)],
    isFeatured: true,
  },
  {
    ...shared,
    slug: "islamic-calligraphy-shahada",
    name: "Islamic Calligraphy: Shahada",
    description: "The Shahada, the declaration of faith, in traditional Arabic script.",
    collection: "islamic",
    subject: "faith",
    sizes: [size(20, 30, 54_99), size(30, 40, 74_99), size(40, 60, 94_99), size(70, 100, 139_99)],
    isNew: true,
    isFeatured: true,
  },
  {
    ...shared,
    slug: "eye-of-horus",
    name: "Eye of Horus",
    description: "The Eye of Horus, an ancient Egyptian symbol of protection, royal power and good health.",
    collection: "pharaonic",
    subject: "symbols",
    sizes: [size(20, 30, 49_99), size(30, 40, 69_99), size(40, 60, 89_99)],
  },
  {
    ...shared,
    slug: "quranic-verse-ayatul-kursi",
    name: "Quranic Verse: Ayatul Kursi",
    description: "Ayatul Kursi, the Throne Verse, in Arabic calligraphy.",
    collection: "islamic",
    subject: "quran",
    sizes: [size(20, 30, 59_99), size(30, 40, 79_99), size(40, 60, 99_99), size(70, 100, 149_99)],
  },
]
