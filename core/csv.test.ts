import { expect, it } from "vitest"

import { toCsv } from "./csv"

it("writes a file that Excel opens with Arabic letters", () => {
  expect(
    toCsv([
      ["الاسم", "price"],
      ["Sara, Cairo", 19.5],
      [null, 0],
    ]),
  ).toBe('\ufeffالاسم,price\r\n"Sara, Cairo",19.5\r\n,0\r\n')
})

it("keeps quotes, and never lets a text run as a formula", () => {
  expect(toCsv([['30 "cm"', "=1+1", "@sara", "-5", "+20100"]])).toBe(
    `\ufeff"30 ""cm""",'=1+1,'@sara,'-5,'+20100\r\n`,
  )
})
