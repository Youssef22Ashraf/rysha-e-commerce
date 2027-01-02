import { expect, it } from "vitest"

import type { Locale } from "@/core/locale"
import { priceCart } from "@/core/pricing"
import { sampleProducts } from "@/features/catalog/sample-products"

import { orderMessage } from "./order-message"

const message = (locale: Locale) =>
  orderMessage(
    priceCart(
      [
        { slug: "ankh-key-of-life", size: "20x30", papyrus: "natural", quantity: 2 },
        {
          slug: "pharaonic-cartouche-lotus",
          size: "60x70",
          papyrus: "aged",
          cartoucheName: "Sara",
          quantity: 1,
        },
      ],
      sampleProducts(locale),
    ),
    locale,
  )

it("lists every piece with its choices, quantity and the total", () => {
  expect(message("en")).toBe(`Hello Rysha, I would like to order:

1. Ankh (Key of Life)
   20 × 30 cm, natural papyrus
   Quantity 2: $89.98

2. Pharaonic Cartouche & Lotus
   60 × 70 cm, aged papyrus
   Name in the cartouche: Sara
   Quantity 1: $109.99

Subtotal: $199.97
Delivery: $15.00
Total: $214.97`)
})

it("says the same in Arabic", () => {
  expect(message("ar").replaceAll("\u00a0", " ")).toBe(`مرحبًا ريشة، أود أن أطلب:

1. مفتاح الحياة (عنخ)
   20 × 30 سم، بردي طبيعي
   الكمية 2: 89.98 دولار

2. خرطوش فرعوني وزهور اللوتس
   60 × 70 سم، بردي معتّق
   الاسم داخل الخرطوش: Sara
   الكمية 1: 109.99 دولار

المجموع الفرعي: 199.97 دولار
التوصيل: 15.00 دولار
الإجمالي: 214.97 دولار`)
})
