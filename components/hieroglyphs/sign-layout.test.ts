import { describe, expect, it } from "vitest"

import { placeSigns, widthAt, type PlacedSign } from "./sign-layout"
import { signShapes, type SignName } from "./sign-shapes"

const loop = { width: 154, height: 321 }

const edges = ({ name, x, y, scale }: PlacedSign) => ({
  left: x,
  top: y,
  right: x + signShapes[name].width * scale,
  bottom: y + signShapes[name].height * scale,
})

const examples: SignName[][] = [
  ["mouth"],
  ["mouth", "twoReeds", "pool", "vulture"],
  ["ankh", "ankh", "ankh", "ankh"],
  ["pool", "ankh", "scarab", "mouth", "eye", "vulture", "twoReeds", "lotus", "pool", "ankh", "ankh", "eye"],
]

describe("placing signs in a cartouche", () => {
  it.each(examples)("keeps every sign inside the loop, without touching another: %s", (...names) => {
    const placed = placeSigns(names, loop).map(edges)
    expect(placed).toHaveLength(names.length)

    placed.forEach((sign, index) => {
      const nearestEnd = Math.min(sign.top, loop.height - sign.bottom)
      const furthestSide = Math.max(loop.width / 2 - sign.left, sign.right - loop.width / 2)
      expect(nearestEnd).toBeGreaterThanOrEqual(0)
      expect(furthestSide).toBeLessThanOrEqual(widthAt(loop, nearestEnd) / 2 + 0.001)

      for (const other of placed.slice(index + 1)) {
        const isBeside = sign.right < other.left
        const isAbove = sign.bottom < other.top
        expect(isBeside || isAbove).toBe(true)
      }
    })
  })

  it("puts a short name in the middle", () => {
    const [sign] = placeSigns(["ankh"], loop).map(edges)
    expect(sign && sign.left + sign.right).toBeCloseTo(loop.width)
    expect(sign && sign.top + sign.bottom).toBeCloseTo(loop.height)
  })

  it("puts narrow signs side by side when they can be larger that way", () => {
    const [mouth, first, second] = placeSigns(["mouth", "ankh", "ankh", "mouth", "scarab"], loop)
    expect(first?.y).toBeGreaterThan(mouth?.y ?? 0)
    expect(second?.y).toBe(first?.y)
  })

  it("keeps a short name in one column", () => {
    const [first, ...others] = placeSigns(["mouth", "twoReeds", "pool", "vulture"], loop).map(edges)
    for (const { left, right } of others) {
      expect(left + right).toBeCloseTo((first?.left ?? 0) + (first?.right ?? 0))
    }
  })

  it("places nothing when there is no name", () => {
    expect(placeSigns([], loop)).toEqual([])
  })
})
