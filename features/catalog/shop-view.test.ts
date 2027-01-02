import { describe, expect, it } from "vitest"

import { locales, type Locale } from "@/core/locale"
import { noFilter } from "@/core/product-filter"

import { sampleProducts, sampleSlugs, searchSamples } from "./sample-products"
import { shopAddress, wordsIn } from "./shop-address"
import { getShopView } from "./shop-view"

const open = (address: string, locale: Locale = "en") => {
  const { searchParams } = new URL(address, "https://example.com")
  const params = Object.fromEntries(
    [...new Set(searchParams.keys())].map((name) => [name, searchParams.getAll(name)]),
  )
  const { found } = searchSamples(wordsIn(params), locale)
  return getShopView({ all: sampleProducts(locale), found, params, locale })
}

const slugs = (address: string) => open(address).products.map(({ slug }) => slug)

describe("the shop page", () => {
  it("shows every piece without choices", () => {
    expect(open("/shop").products).toHaveLength(sampleSlugs.length)
    expect(open("/shop").choice).toEqual({ words: "", filter: noFilter, sort: "featured" })
  })

  it("reads the choices from the address", () => {
    expect(slugs("/shop?collection=islamic&price=under-50")).toEqual([])
    expect(slugs("/shop?size=100x200")).toEqual(["arch-of-the-99-names"])
    expect(slugs("/shop?subject=symbols&subject=sky&size=70x100")).toEqual([
      "the-zodiac",
      "ankh-key-of-life",
      "eye-of-horus",
    ])
    expect(slugs("/shop?subject=faith&sort=price-high")).toEqual([
      "99-names-of-allah",
      "islamic-calligraphy-shahada",
    ])
  })

  it("writes the same choices back into the address", () => {
    const address = "/shop?q=eye+of+horus&collection=pharaonic&size=30x40&size=60x70&sort=price-low"
    expect(shopAddress(open(address).choice)).toBe(address)
    expect(shopAddress(open("/shop").choice)).toBe("/shop")
  })

  it("ignores values that do not exist", () => {
    expect(shopAddress(open("/shop?size=1x1&subject=cats&sort=random&other=1").choice)).toBe("/shop")
  })

  it("searches among the pieces that fit the filters", () => {
    expect(slugs("/shop?q=names").length).toBeGreaterThan(2)
    expect(slugs("/shop?q=names&size=100x200")).toEqual(["arch-of-the-99-names"])
    expect(slugs("/shop?q=names&size=100x200&collection=pharaonic")).toEqual([])
  })

  it("shows the best match first, until the visitor chooses another order", () => {
    expect(slugs("/shop?q=lotus")).toEqual(["pharaonic-cartouche-lotus", "scarab-and-two-names"])
    expect(slugs("/shop?q=lotus&sort=price-high")).toEqual([
      "scarab-and-two-names",
      "pharaonic-cartouche-lotus",
    ])
  })

  it("keeps every option while it searches, and counts only what was found", () => {
    const [collection, subject] = open("/shop?q=horus").groups
    expect(collection?.options.map(({ value, count }) => [value, count])).toEqual([
      ["pharaonic", 1],
      ["islamic", 0],
    ])
    expect(subject?.options).toHaveLength(6)
  })

  it("only reads the first and the beginning of very long words", () => {
    expect(open(`/shop?q=${"a".repeat(500)}&q=lotus`).choice.words).toBe("a".repeat(60))
    expect(open("/shop?q=%20%20").choice.words).toBe("")
  })

  it("counts what each option would show", () => {
    const [collection] = open("/shop?size=100x200").groups
    expect(collection?.options.map(({ value, count }) => [value, count])).toEqual([
      ["pharaonic", 0],
      ["islamic", 1],
    ])
  })

  it("offers each size once, also when some pieces hang across", () => {
    const size = open("/shop").groups.find(({ name }) => name === "size")
    expect(size?.options.map(({ label }) => label)).toEqual([
      "20 × 30 cm",
      "30 × 40 cm",
      "60 × 70 cm",
      "70 × 100 cm",
      "100 × 200 cm",
    ])
    expect(slugs("/shop?size=20x30")).toContain("surah-al-fatiha")
  })

  it("can find every piece through every filter", () => {
    for (const { name, options } of open("/shop").groups) {
      const found = options.flatMap(({ value }) => slugs(`/shop?${name}=${value}`))
      expect(new Set(found), name).toEqual(new Set(sampleSlugs))
    }
  })

  it("finds the same pieces in every language", () => {
    const address = "/shop?subject=symbols&size=30x40&price=50-to-100&sort=price-high"
    const [english, arabic] = locales.map((locale) => open(address, locale))
    expect(arabic?.products.map(({ slug }) => slug)).toEqual(english?.products.map(({ slug }) => slug))
    expect(arabic?.choice).toEqual(english?.choice)
    expect(arabic?.groups.map(({ label }) => label)).toEqual(["المجموعة", "الموضوع", "المقاس", "السعر"])
  })
})
