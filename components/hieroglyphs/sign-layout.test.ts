import { describe, expect, it } from "vitest"

import { placeSigns, type PlacedSign } from "./sign-layout"
import { signShapes, type SignName } from "./sign-shapes"

const box = { width: 144, height: 292 }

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
  it.each(examples)("keeps every sign inside the box, without touching another: %s", (...names) => {
    const placed = placeSigns(names, box).map(edges)
    expect(placed).toHaveLength(names.length)

    placed.forEach((sign, index) => {
      expect(sign.left).toBeGreaterThanOrEqual(-0.001)
      expect(sign.top).toBeGreaterThanOrEqual(-0.001)
      expect(sign.right).toBeLessThanOrEqual(box.width + 0.001)
      expect(sign.bottom).toBeLessThanOrEqual(box.height + 0.001)

      for (const other of placed.slice(index + 1)) {
        const isBeside = sign.right < other.left
        const isAbove = sign.bottom < other.top
        expect(isBeside || isAbove).toBe(true)
      }
    })
  })

  it("puts a short name in the middle", () => {
    const [sign] = placeSigns(["ankh"], box).map(edges)
    expect(sign && sign.left + sign.right).toBeCloseTo(box.width)
    expect(sign && sign.top + sign.bottom).toBeCloseTo(box.height)
  })

  it("puts narrow signs side by side when they can be larger that way", () => {
    const [mouth, first, second] = placeSigns(["mouth", "ankh", "ankh", "mouth", "scarab"], box)
    expect(first?.y).toBeGreaterThan(mouth?.y ?? 0)
    expect(second?.y).toBe(first?.y)
  })

  it("places nothing when there is no name", () => {
    expect(placeSigns([], box)).toEqual([])
  })
})
