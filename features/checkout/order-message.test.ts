import { expect, it } from "vitest"

import { priceCart } from "@/core/pricing"
import { sampleProducts } from "@/features/catalog/sample-products"

import { orderMessage } from "./order-message"

it("lists every piece with its choices, quantity and the total", () => {
  const price = priceCart(
    [
      { slug: "ankh-key-of-life", size: "20x30", papyrus: "natural", quantity: 2 },
      {
        slug: "pharaonic-cartouche-lotus",
        size: "40x60",
        papyrus: "aged",
        cartoucheName: "Sara",
        quantity: 1,
      },
    ],
    sampleProducts,
  )

  expect(orderMessage(price)).toBe(`Hello Rysha, I would like to order:

1. Ankh (Key of Life)
   20 × 30 cm, natural papyrus
   Quantity 2: $89.98

2. Pharaonic Cartouche & Lotus
   40 × 60 cm, aged papyrus
   Name in the cartouche: Sara
   Quantity 1: $89.99

Subtotal: $179.97
Delivery: $15.00
Total: $194.97`)
})
