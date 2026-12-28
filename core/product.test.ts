import { expect, it } from "vitest"

import { usd } from "./money"
import { cheapestSize, pieceCount, sizeLabel, type ProductSize } from "./product"

const size = (widthCm: number, heightCm: number, cents: number): ProductSize => ({
  id: `${widthCm}x${heightCm}`,
  widthCm,
  heightCm,
  price: usd(cents),
})

it("finds the cheapest size in any order", () => {
  expect(cheapestSize([size(40, 60, 90_00), size(20, 30, 50_00), size(30, 40, 70_00)]).id).toBe("20x30")
})

it("counts one piece and many pieces", () => {
  expect([0, 1, 2].map(pieceCount)).toEqual(["0 pieces", "1 piece", "2 pieces"])
})

it("writes a size with its unit", () => {
  expect(sizeLabel({ widthCm: 20, heightCm: 30 })).toBe("20 × 30 cm")
})
