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
      many: (count) => `${count} طلبًا`,
      hundreds: (count) => `${count} طلب`,
    })
  expect([0, 1, 2, 3, 10, 11, 99, 100, 102, 103, 111, 200, 1140].map(pieces)).toEqual([
    "لا قطع",
    "قطعة واحدة",
    "قطعتان",
    "3 قطع",
    "10 قطع",
    "11 طلبًا",
    "99 طلبًا",
    "100 طلب",
    "102 طلب",
    "103 قطع",
    "111 طلبًا",
    "200 طلب",
    "1,140 طلبًا",
  ])
})
