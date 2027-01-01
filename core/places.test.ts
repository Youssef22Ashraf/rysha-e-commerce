import { expect, it } from "vitest"

import { countries, governorates, isCountry } from "./places"

it("has all governorates and no country twice", () => {
  expect(new Set(governorates).size).toBe(27)
  expect(new Set(countries).size).toBe(countries.length)
  expect(countries.every((code) => /^[A-Z]{2}$/.test(code))).toBe(true)
  expect(isCountry("EG")).toBe(true)
  expect(isCountry("XX")).toBe(false)
})
