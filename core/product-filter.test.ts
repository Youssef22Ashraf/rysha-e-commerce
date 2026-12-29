import { describe, expect, it } from "vitest"

import { usd } from "./money"
import type { Product, ProductSize } from "./product"
import { filterProducts, noFilter, sortProducts, type ProductFilter } from "./product-filter"

const size = (id: string, cents: number): ProductSize => ({ id, widthCm: 0, heightCm: 0, price: usd(cents) })

const piece = (slug: string, details: Pick<Product, "collection" | "subject" | "sizes">): Product => ({
  slug,
  name: slug,
  description: "",
  artist: "",
  papyrus: ["natural"],
  ...details,
})

const products = [
  piece("ankh", {
    collection: "pharaonic",
    subject: "symbols",
    sizes: [size("small", 45_00), size("large", 85_00)],
  }),
  piece("zodiac", {
    collection: "pharaonic",
    subject: "sky",
    sizes: [size("small", 60_00), size("large", 100_00)],
  }),
  piece("kursi", { collection: "islamic", subject: "quran", sizes: [size("small", 49_99)] }),
]

const find = (filter: Partial<ProductFilter>) => filterProducts(products, { ...noFilter, ...filter })
const names = (found: readonly Product[]) => found.map(({ slug }) => slug)

describe("filterProducts", () => {
  it("shows everything, in every size, without a filter", () => {
    expect(names(find({}))).toEqual(["ankh", "zodiac", "kursi"])
    expect(find({})[0]?.matchingSizes).toHaveLength(2)
  })

  it("accepts any of the values chosen in one filter", () => {
    expect(names(find({ subject: ["sky", "quran"] }))).toEqual(["zodiac", "kursi"])
  })

  it("needs every filter to fit", () => {
    expect(names(find({ collection: ["pharaonic"], subject: ["quran"] }))).toEqual([])
  })

  it("needs one size that fits both the size and the price", () => {
    // The ankh has a large size and costs less than $50, but not in the same piece.
    expect(names(find({ size: ["large"], price: ["under-50"] }))).toEqual([])
    expect(names(find({ size: ["large"], price: ["50-to-100"] }))).toEqual(["ankh"])
  })

  it("keeps only the sizes that fit, so the right price is shown", () => {
    expect(find({ size: ["large"] })[0]?.matchingSizes).toEqual([size("large", 85_00)])
  })

  it.each([
    ["under-50", ["ankh", "kursi"]],
    ["50-to-100", ["ankh", "zodiac"]],
    ["from-100", ["zodiac"]],
  ])("puts every price in exactly one range: %s", (range, expected) => {
    expect(names(find({ price: [range] }))).toEqual(expected)
  })

  it("finds nothing for a value that does not exist", () => {
    expect(find({ price: ["free"] })).toEqual([])
  })
})

describe("sortProducts", () => {
  it("keeps our own order when nothing is chosen", () => {
    expect(names(sortProducts(find({}), "featured"))).toEqual(["ankh", "zodiac", "kursi"])
  })

  it("sorts by the price of the sizes that were found", () => {
    expect(names(sortProducts(find({}), "price-low"))).toEqual(["ankh", "kursi", "zodiac"])
    expect(names(sortProducts(find({ size: ["large"] }), "price-high"))).toEqual(["zodiac", "ankh"])
  })
})
