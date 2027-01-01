import { expect, it } from "vitest"

import { priceForField, readCount, readPrice } from "./typed-number"

it("reads prices in the digits of every keyboard", () => {
  expect(readPrice("300")).toBe(300_00)
  expect(readPrice("٣٠٠")).toBe(300_00)
  expect(readPrice("۳۰۰")).toBe(300_00)
  expect(readPrice(" 19.99 ")).toBe(19_99)
  expect(readPrice("19.9")).toBe(19_90)
  expect(readPrice("1,234.50")).toBe(1234_50)
  expect(readPrice("١٬٢٣٤٫٥٠")).toBe(1234_50)
})

it("never loses a cent", () => {
  const lost = []
  for (let cents = 0; cents < 30_000; cents++) {
    const typed = `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`
    if (readPrice(typed) !== cents) lost.push(typed)
  }
  expect(lost).toEqual([])
})

it("refuses everything that could mean something else", () => {
  const wrong = [
    "",
    " ",
    "abc",
    "19.999",
    "1e3",
    "-5",
    "1,50",
    "0x10",
    "300 EGP",
    "1.2.3",
    "12,34,567",
    "99999999",
  ]
  expect(wrong.filter((typed) => readPrice(typed) !== null)).toEqual([])
})

it("reads whole numbers", () => {
  expect(["12", "١٢", " 0 "].map(readCount)).toEqual([12, 12, 0])
  expect(["", "1.5", "-1", "1,000", "1234567"].map(readCount)).toEqual([null, null, null, null, null])
})

it("writes a price the way it was typed", () => {
  expect([300_00, 19_99, 19_90, 0].map(priceForField)).toEqual(["300", "19.99", "19.90", "0"])
})
