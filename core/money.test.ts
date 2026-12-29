import { describe, expect, it } from "vitest"

import { add, compare, formatMoney, money, multiply, toDecimal, usd } from "./money"

describe("money", () => {
  it("adds without losing cents", () => {
    // With decimals, 0.1 + 0.2 is 0.30000000000000004.
    expect(add(usd(10), usd(20))).toEqual(usd(30))
  })

  it("multiplies by a quantity", () => {
    expect(multiply(usd(49_99), 3)).toEqual(usd(149_97))
  })

  it("refuses to mix currencies", () => {
    expect(() => add(usd(100), money(100, "EGP"))).toThrow(TypeError)
  })

  it("compares amounts, but never across currencies", () => {
    expect([usd(300), usd(100), usd(200)].sort(compare)).toEqual([usd(100), usd(200), usd(300)])
    expect(() => compare(usd(100), money(100, "EGP"))).toThrow(TypeError)
  })

  it.each([49.99, Number.NaN, Number.POSITIVE_INFINITY])("refuses %s as an amount", (amount) => {
    expect(() => usd(amount)).toThrow(RangeError)
  })

  it("writes plain decimals for other systems", () => {
    expect([usd(49_99), usd(50_00), usd(5)].map(toDecimal)).toEqual(["49.99", "50.00", "0.05"])
  })

  it("shows dollars and pounds in both languages", () => {
    const [dollars, pounds] = [usd(1_234_50), money(1_500_00, "EGP")]
    expect(formatMoney(dollars, "en")).toBe("$1,234.50")
    expect(formatMoney(pounds, "en")).toBe("EGP\u00a01,500.00")
    expect(formatMoney(dollars, "ar")).toBe("1,234.50\u00a0دولار")
    expect(formatMoney(pounds, "ar")).toBe("1,500.00\u00a0جنيه")
  })
})
