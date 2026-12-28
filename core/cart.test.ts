import { describe, expect, it } from "vitest"

import {
  addLine,
  countPieces,
  lineKey,
  MAX_QUANTITY,
  parseCart,
  removeLine,
  setQuantity,
  type CartLine,
} from "./cart"
import { MAX_NAME_LENGTH } from "./hieroglyphs"

const ankh: CartLine = { slug: "ankh-key-of-life", size: "20x30", papyrus: "natural", quantity: 1 }

describe("adding pieces", () => {
  it("joins the same piece, size and papyrus into one line", () => {
    const lines = addLine([ankh], { ...ankh, quantity: 2 })
    expect(lines).toEqual([{ ...ankh, quantity: 3 }])
  })

  it("keeps another size or papyrus on its own line", () => {
    const lines = [
      { ...ankh, size: "30x40" },
      { ...ankh, papyrus: "aged" as const },
    ].reduce(addLine, [ankh])
    expect(lines).toHaveLength(3)
  })

  it("keeps every name on its own line", () => {
    const lines = ["Sara", "سارة", "Sara"]
      .map((cartoucheName) => ({ ...ankh, cartoucheName }))
      .reduce(addLine, [ankh])
    expect(lines.map(({ cartoucheName, quantity }) => [cartoucheName, quantity])).toEqual([
      [undefined, 1],
      ["Sara", 2],
      ["سارة", 1],
    ])
  })

  it("does not change the cart it was given", () => {
    const before = [ankh]
    addLine(before, ankh)
    expect(before).toEqual([ankh])
  })

  it("stops at the largest quantity", () => {
    expect(addLine([{ ...ankh, quantity: 9 }], { ...ankh, quantity: 5 })[0]?.quantity).toBe(MAX_QUANTITY)
  })
})

describe("changing pieces", () => {
  it.each([
    [4, 4],
    [0, 1],
    [-3, 1],
    [2.7, 2],
    [99, MAX_QUANTITY],
    [Number.NaN, 1],
  ])("turns a requested quantity of %s into %s", (requested, saved) => {
    expect(setQuantity([ankh], lineKey(ankh), requested)[0]?.quantity).toBe(saved)
  })

  it("removes only the chosen line", () => {
    const aged = { ...ankh, papyrus: "aged" as const }
    expect(removeLine([ankh, aged], lineKey(ankh))).toEqual([aged])
  })

  it("counts pieces, not lines", () => {
    expect(
      countPieces([
        { ...ankh, quantity: 2 },
        { ...ankh, size: "30x40", quantity: 3 },
      ]),
    ).toBe(5)
  })
})

describe("reading a saved cart", () => {
  it("reads back what was saved", () => {
    const lines = [ankh, { ...ankh, cartoucheName: "Sara" }]
    expect(parseCart(JSON.stringify(lines))).toEqual(lines)
  })

  it.each([null, "", "not json", "{}", "null", '"text"'])("treats %s as an empty cart", (saved) => {
    expect(parseCart(saved)).toEqual([])
  })

  it("leaves out broken lines and keeps the good ones", () => {
    const broken = [
      null,
      5,
      {},
      { ...ankh, papyrus: "gold" },
      { ...ankh, quantity: "2" },
      { ...ankh, cartoucheName: 7 },
      { ...ankh, cartoucheName: " " },
      { ...ankh, cartoucheName: "a".repeat(MAX_NAME_LENGTH + 1) },
    ]
    expect(parseCart(JSON.stringify([...broken, ankh]))).toEqual([ankh])
  })

  it("ignores extra fields such as an edited price", () => {
    expect(parseCart(JSON.stringify([{ ...ankh, price: 1 }]))).toEqual([ankh])
  })

  it("corrects edited quantities and joins repeated lines", () => {
    expect(parseCart(JSON.stringify([{ ...ankh, quantity: 1e9 }, ankh]))).toEqual([
      { ...ankh, quantity: MAX_QUANTITY },
    ])
  })
})
