import { describe, expect, it } from "vitest"

import type { CartLine } from "./cart"
import { usd } from "./money"
import { priceCart } from "./pricing"
import type { Product } from "./product"

const ankh: Product = {
  slug: "ankh",
  name: "Ankh",
  description: "",
  collection: "pharaonic",
  subject: "symbols",
  artist: "",
  sizes: [
    { id: "20x30", widthCm: 20, heightCm: 30, price: usd(44_99) },
    { id: "30x40", widthCm: 30, heightCm: 40, price: usd(64_99) },
  ],
  papyrus: ["natural"],
}

const line = (change: Partial<CartLine> = {}): CartLine => ({
  slug: "ankh",
  size: "20x30",
  papyrus: "natural",
  quantity: 1,
  ...change,
})

describe("priceCart", () => {
  it("charges the price of the chosen size for every piece, plus delivery once", () => {
    const price = priceCart([line({ quantity: 2 }), line({ size: "30x40" })], [ankh])
    expect(price.lines.map(({ total }) => total)).toEqual([usd(89_98), usd(64_99)])
    expect(price.subtotal).toEqual(usd(154_97))
    expect(price.delivery).toEqual(usd(15_00))
    expect(price.total).toEqual(usd(169_97))
  })

  it("charges nothing for an empty cart", () => {
    expect(priceCart([], [ankh]).total).toEqual(usd(0))
  })

  it.each([
    ["piece", { slug: "sold-out" }],
    ["size", { size: "100x200" }],
    ["papyrus", { papyrus: "aged" as const }],
    ["name in the cartouche", { cartoucheName: "Sara" }],
  ])("sets aside a %s that is no longer sold, without charging for it", (_, change) => {
    const gone = line(change)
    const price = priceCart([gone, line()], [ankh])
    expect(price.unavailable).toEqual([gone])
    expect(price.subtotal).toEqual(usd(44_99))
  })

  it("sells a piece with a cartouche with a name in it", () => {
    const named = line({ cartoucheName: "Sara" })
    expect(priceCart([named], [{ ...ankh, hasCartouche: true }]).lines).toMatchObject([{ line: named }])
  })

  it("does not charge delivery when nothing can be bought", () => {
    expect(priceCart([line({ slug: "sold-out" })], [ankh]).total).toEqual(usd(0))
  })
})
