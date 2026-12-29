import { expect, it } from "vitest"

import { usd } from "./money"
import { cheapestSize, type ProductSize } from "./product"

const size = (widthCm: number, heightCm: number, cents: number): ProductSize => ({
  id: `${widthCm}x${heightCm}`,
  widthCm,
  heightCm,
  price: usd(cents),
})

it("finds the cheapest size in any order", () => {
  expect(cheapestSize([size(40, 60, 90_00), size(20, 30, 50_00), size(30, 40, 70_00)]).id).toBe("20x30")
})
