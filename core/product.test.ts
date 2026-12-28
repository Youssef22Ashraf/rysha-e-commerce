import { expect, it } from "vitest"

import { usd } from "./money"
import { lowestPrice, sizeLabel, type ProductSize } from "./product"

const size = (widthCm: number, heightCm: number, cents: number): ProductSize => ({
  id: `${widthCm}x${heightCm}`,
  widthCm,
  heightCm,
  price: usd(cents),
})

it("finds the lowest price in any order", () => {
  expect(lowestPrice({ sizes: [size(40, 60, 90_00), size(20, 30, 50_00), size(30, 40, 70_00)] })).toEqual(
    usd(50_00),
  )
})

it("writes a size with its unit", () => {
  expect(sizeLabel({ widthCm: 20, heightCm: 30 })).toBe("20 × 30 cm")
})
