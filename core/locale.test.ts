import { expect, it } from "vitest"

import { countInArabic, isLocale } from "./locale"

it("knows the languages of the shop", () => {
  expect(["en", "ar", "fr", "EN", ""].filter(isLocale)).toEqual(["en", "ar"])
})

it("counts in Arabic", () => {
  const pieces = (count: number) =>
    countInArabic(count, {
      none: "لا قطع",
      one: "قطعة واحدة",
      two: "قطعتان",
      few: (count) => `${count} قطع`,
      many: (count) => `${count} قطعة`,
    })
  expect([0, 1, 2, 3, 10, 11, 99, 100, 103].map(pieces)).toEqual([
    "لا قطع",
    "قطعة واحدة",
    "قطعتان",
    "3 قطع",
    "10 قطع",
    "11 قطعة",
    "99 قطعة",
    "100 قطعة",
    "103 قطع",
  ])
})
