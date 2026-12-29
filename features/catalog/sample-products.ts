import { translated, type Locale, type Translated } from "@/core/locale"
import { usd } from "@/core/money"
import type { Product, ProductSize } from "@/core/product"

interface Piece extends Omit<Product, "name" | "description" | "artist" | "papyrus" | "photo"> {
  readonly text: Translated<Pick<Product, "name" | "description">>
  /** `alt` describes the photo to those who cannot see it. */
  readonly photo?: { readonly src: string; readonly alt: Translated<string> }
}

const size = (widthCm: number, heightCm: number, cents: number): ProductSize => ({
  id: `${widthCm}x${heightCm}`,
  widthCm,
  heightCm,
  price: usd(cents),
})

const artist = translated({ en: "Ashraf Youssef", ar: "أشرف يوسف" })

/**
 * Sample prices. The real ones come from the price sheet, and this file is replaced by the database.
 */
const pieces: readonly Piece[] = [
  {
    slug: "pharaonic-cartouche-lotus",
    text: translated({
      en: {
        name: "Pharaonic Cartouche & Lotus",
        description:
          "A Pharaonic cartouche surrounded by lotus flowers, the ancient Egyptian symbol of rebirth and regeneration.",
      },
      ar: {
        name: "خرطوش فرعوني وزهور اللوتس",
        description: "خرطوش فرعوني تحيط به زهور اللوتس، رمز البعث والتجدد عند المصريين القدماء.",
      },
    }),
    collection: "pharaonic",
    subject: "names",
    sizes: [size(20, 30, 49_99), size(30, 40, 69_99), size(40, 60, 89_99), size(70, 100, 129_99)],
    hasCartouche: true,
    photo: {
      src: "/products/pharaonic-cartouche-lotus.jpg",
      alt: translated({
        en: "Framed papyrus with an empty cartouche ringed by hieroglyph letters, under a winged sun and between two lotus flowers",
        ar: "بردية في إطار، فيها خرطوش فارغ حوله حروف هيروغليفية، تحت قرص شمس مجنح وبين زهرتي لوتس",
      }),
    },
    isNew: true,
    isFeatured: true,
  },
  {
    slug: "the-zodiac",
    text: translated({
      en: {
        name: "The Zodiac",
        description:
          "The ancient Egyptian zodiac, with its sky symbols and hieroglyphs arranged in a circle.",
      },
      ar: {
        name: "دائرة الأبراج",
        description: "دائرة الأبراج المصرية القديمة، برموز السماء والكتابة الهيروغليفية مرتبة في دائرة.",
      },
    }),
    collection: "pharaonic",
    subject: "sky",
    sizes: [size(20, 30, 59_99), size(30, 40, 79_99), size(40, 60, 99_99), size(70, 100, 149_99)],
    isFeatured: true,
  },
  {
    slug: "ankh-key-of-life",
    text: translated({
      en: {
        name: "Ankh (Key of Life)",
        description: "The Ankh, or Key of Life, is the hieroglyph for life and immortality.",
      },
      ar: {
        name: "مفتاح الحياة (عنخ)",
        description: "العنخ، أو مفتاح الحياة، هو العلامة الهيروغليفية التي ترمز إلى الحياة والخلود.",
      },
    }),
    collection: "pharaonic",
    subject: "symbols",
    sizes: [size(20, 30, 44_99), size(30, 40, 64_99), size(40, 60, 84_99)],
    isFeatured: true,
  },
  {
    slug: "islamic-calligraphy-shahada",
    text: translated({
      en: {
        name: "Islamic Calligraphy: Shahada",
        description: "The Shahada, the declaration of faith, in traditional Arabic script.",
      },
      ar: { name: "خط عربي: الشهادتان", description: "الشهادتان بالخط العربي التقليدي." },
    }),
    collection: "islamic",
    subject: "faith",
    sizes: [size(20, 30, 54_99), size(30, 40, 74_99), size(40, 60, 94_99), size(70, 100, 139_99)],
    isNew: true,
    isFeatured: true,
  },
  {
    slug: "eye-of-horus",
    text: translated({
      en: {
        name: "Eye of Horus",
        description:
          "The Eye of Horus, an ancient Egyptian symbol of protection, royal power and good health.",
      },
      ar: {
        name: "عين حورس",
        description: "عين حورس، رمز الحماية والقوة الملكية والصحة عند المصريين القدماء.",
      },
    }),
    collection: "pharaonic",
    subject: "symbols",
    sizes: [size(20, 30, 49_99), size(30, 40, 69_99), size(40, 60, 89_99)],
  },
  {
    slug: "quranic-verse-ayatul-kursi",
    text: translated({
      en: {
        name: "Quranic Verse: Ayatul Kursi",
        description: "Ayatul Kursi, the Throne Verse, in Arabic calligraphy.",
      },
      ar: { name: "آية الكرسي", description: "آية الكرسي مكتوبة بالخط العربي." },
    }),
    collection: "islamic",
    subject: "quran",
    sizes: [size(20, 30, 59_99), size(30, 40, 79_99), size(40, 60, 99_99), size(70, 100, 149_99)],
  },
]

export const sampleSlugs: readonly string[] = pieces.map(({ slug }) => slug)

export const sampleProducts = (locale: Locale): readonly Product[] =>
  pieces.map(({ text, photo, ...piece }) => ({
    ...piece,
    ...text[locale],
    artist: artist[locale],
    papyrus: ["natural", "aged"],
    photo: photo && { src: photo.src, alt: photo.alt[locale] },
  }))
