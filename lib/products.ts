import type { Product } from "@/types/product"

export const featuredProducts: Product[] = [
  {
    id: "1",
    name: "Pharaonic Cartouche & Lotus",
    slug: "pharaonic-cartouche-lotus",
    description:
      "A beautiful representation of a Pharaonic cartouche surrounded by lotus flowers, symbolizing rebirth and regeneration in ancient Egyptian culture.",
    price: 49.99,
    images: ["/placeholder.svg?height=600&width=600"],
    category: "pharaonic",
    artist: "Ashraf Youssef",
    sizes: [
      { name: "20×30cm", price: 49.99 },
      { name: "30×40cm", price: 69.99 },
      { name: "40×60cm", price: 89.99 },
      { name: "70×100cm", price: 129.99 },
    ],
    colors: [
      { name: "Natural", value: "#e5d6ad" },
      { name: "Aged", value: "#d4ba76" },
    ],
    isNew: true,
    featured: true,
  },
  {
    id: "2",
    name: "The Zodiac",
    slug: "the-zodiac",
    description:
      "A detailed representation of the ancient Egyptian zodiac, featuring celestial symbols and hieroglyphics arranged in a circular pattern.",
    price: 59.99,
    images: ["/placeholder.svg?height=600&width=600"],
    category: "pharaonic",
    artist: "Ashraf Youssef",
    sizes: [
      { name: "20×30cm", price: 59.99 },
      { name: "30×40cm", price: 79.99 },
      { name: "40×60cm", price: 99.99 },
      { name: "70×100cm", price: 149.99 },
    ],
    colors: [
      { name: "Natural", value: "#e5d6ad" },
      { name: "Aged", value: "#d4ba76" },
    ],
    isNew: false,
    featured: true,
  },
  {
    id: "3",
    name: "Ankh (Key of Life)",
    slug: "ankh-key-of-life",
    description:
      "The Ankh, also known as the Key of Life, is an ancient Egyptian hieroglyphic symbol representing life and immortality.",
    price: 44.99,
    images: ["/placeholder.svg?height=600&width=600"],
    category: "pharaonic",
    artist: "Ashraf Youssef",
    sizes: [
      { name: "20×30cm", price: 44.99 },
      { name: "30×40cm", price: 64.99 },
      { name: "40×60cm", price: 84.99 },
    ],
    colors: [
      { name: "Natural", value: "#e5d6ad" },
      { name: "Aged", value: "#d4ba76" },
    ],
    isNew: false,
    featured: true,
  },
  {
    id: "4",
    name: "Islamic Calligraphy - Shahada",
    slug: "islamic-calligraphy-shahada",
    description:
      "Beautiful Islamic calligraphy featuring the Shahada (declaration of faith) in traditional Arabic script.",
    price: 54.99,
    images: ["/placeholder.svg?height=600&width=600"],
    category: "islamic",
    artist: "Ashraf Youssef",
    sizes: [
      { name: "20×30cm", price: 54.99 },
      { name: "30×40cm", price: 74.99 },
      { name: "40×60cm", price: 94.99 },
      { name: "70×100cm", price: 139.99 },
    ],
    colors: [
      { name: "Natural", value: "#e5d6ad" },
      { name: "Aged", value: "#d4ba76" },
    ],
    isNew: true,
    featured: true,
  },
]

export const allProducts: Product[] = [
  ...featuredProducts,
  {
    id: "5",
    name: "Eye of Horus",
    slug: "eye-of-horus",
    description: "The Eye of Horus is an ancient Egyptian symbol of protection, royal power, and good health.",
    price: 49.99,
    images: ["/placeholder.svg?height=600&width=600"],
    category: "pharaonic",
    artist: "Ashraf Youssef",
    sizes: [
      { name: "20×30cm", price: 49.99 },
      { name: "30×40cm", price: 69.99 },
      { name: "40×60cm", price: 89.99 },
    ],
    colors: [
      { name: "Natural", value: "#e5d6ad" },
      { name: "Aged", value: "#d4ba76" },
    ],
    isNew: false,
    featured: false,
  },
  {
    id: "6",
    name: "Quranic Verse - Ayatul Kursi",
    slug: "quranic-verse-ayatul-kursi",
    description:
      "Elegant calligraphy of Ayatul Kursi (The Throne Verse), one of the most powerful verses in the Quran.",
    price: 59.99,
    images: ["/placeholder.svg?height=600&width=600"],
    category: "islamic",
    artist: "Ashraf Youssef",
    sizes: [
      { name: "20×30cm", price: 59.99 },
      { name: "30×40cm", price: 79.99 },
      { name: "40×60cm", price: 99.99 },
      { name: "70×100cm", price: 149.99 },
    ],
    colors: [
      { name: "Natural", value: "#e5d6ad" },
      { name: "Aged", value: "#d4ba76" },
    ],
    isNew: false,
    featured: false,
  },
]
