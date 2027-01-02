import { expect, it } from "vitest"

import { usd } from "./money"
import { cheapestSize, placesOf, type ProductSize } from "./product"

const size = (widthCm: number, heightCm: number, cents: number): ProductSize => ({
  id: `${widthCm}x${heightCm}`,
  widthCm,
  heightCm,
  price: usd(cents),
})

it("finds the cheapest size in any order", () => {
  expect(cheapestSize([size(40, 60, 90_00), size(20, 30, 50_00), size(30, 40, 70_00)]).id).toBe("20x30")
})

it("gives a picture that is wider than high two places in a row", () => {
  const photo = { src: "/piece.jpg", alt: "A piece" }
  expect(placesOf({ photo: { ...photo, width: 1100, height: 800 } })).toBe(2)
  expect(placesOf({ photo: { ...photo, width: 800, height: 1100 } })).toBe(1)
  expect(placesOf({ photo: { ...photo, width: 800, height: 800 } })).toBe(1)
  expect(placesOf({})).toBe(1)
})
