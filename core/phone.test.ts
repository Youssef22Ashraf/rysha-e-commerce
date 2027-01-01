import { expect, it } from "vitest"

import { readPhone, whatsAppLink } from "./phone"

it("writes every way to type an Egyptian number in the same form", () => {
  for (const typed of [
    "01001234567",
    "٠١٠٠١٢٣٤٥٦٧",
    "0100 123 4567",
    "1001234567",
    "+20 100 123 4567",
    "00201001234567",
    "+2001001234567",
  ]) {
    expect(readPhone(typed), typed).toBe("+201001234567")
  }
  expect(readPhone("02 2345 6789")).toBe("+20223456789")
})

it("keeps numbers from other countries", () => {
  expect(readPhone("+49 (30) 123456")).toBe("+4930123456")
})

it("refuses what cannot be a number", () => {
  const wrong = ["", "abc", "123", "+0123456789", "0100123456", "+12345678901234567"]
  expect(wrong.map(readPhone)).toEqual(wrong.map(() => null))
})

it("opens the right chat", () => {
  expect(whatsAppLink("+201001234567")).toBe("https://wa.me/201001234567")
})
