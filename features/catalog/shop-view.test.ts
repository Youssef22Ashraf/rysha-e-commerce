import { describe, expect, it } from "vitest"

import { locales, type Locale } from "@/core/locale"
import { noFilter } from "@/core/product-filter"

import { sampleProducts, sampleSlugs } from "./sample-products"
import { shopAddress } from "./shop-address"
import { getShopView } from "./shop-view"

const open = (address: string, locale: Locale = "en") => {
  const params = new URL(address, "https://example.com").searchParams
  return getShopView(
    sampleProducts(locale),
    Object.fromEntries([...new Set(params.keys())].map((name) => [name, params.getAll(name)])),
    locale,
  )
}

const slugs = (address: string) => open(address).products.map(({ slug }) => slug)

describe("the shop page", () => {
  it("shows every piece without choices", () => {
    expect(open("/shop").products).toHaveLength(sampleSlugs.length)
    expect(open("/shop").choice).toEqual({ filter: noFilter, sort: "featured" })
  })

  it("reads the choices from the address", () => {
    expect(slugs("/shop?collection=islamic&price=under-50")).toEqual([])
    expect(slugs("/shop?subject=symbols&subject=sky&size=70x100")).toEqual(["the-zodiac"])
    expect(slugs("/shop?collection=islamic&sort=price-high")).toEqual([
      "quranic-verse-ayatul-kursi",
      "islamic-calligraphy-shahada",
    ])
  })

  it("writes the same choices back into the address", () => {
    const address = "/shop?collection=pharaonic&size=30x40&size=40x60&sort=price-low"
    expect(shopAddress(open(address).choice)).toBe(address)
    expect(shopAddress(open("/shop").choice)).toBe("/shop")
  })

  it("ignores values that do not exist", () => {
    expect(shopAddress(open("/shop?size=1x1&subject=cats&sort=random&other=1").choice)).toBe("/shop")
  })

  it("counts what each option would show", () => {
    const [collection] = open("/shop?size=70x100").groups
    expect(collection?.options.map(({ value, count }) => [value, count])).toEqual([
      ["pharaonic", 2],
      ["islamic", 2],
    ])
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
