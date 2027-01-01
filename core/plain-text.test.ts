import { expect, it } from "vitest"

import { lineOfText, optionalLine, optionalText, plainText } from "./plain-text"

it("takes away characters that nobody sees, and extra spaces", () => {
  expect(plainText("  Sara\u202e  Ahmed \u200b")).toBe("Sara Ahmed")
  expect(plainText("first \r\n  second\u0007")).toBe("first\nsecond")
  // This invisible character keeps two letters of a word apart, so it stays.
  expect(plainText("می\u200cخواهم")).toBe("می\u200cخواهم")
})

it("reads one line that must be there", () => {
  expect(lineOfText(10).parse(" نور\nسلام ")).toBe("نور سلام")
  for (const wrong of ["", "  ", "\u200b", "12345678901", 5, null]) {
    expect(lineOfText(10).safeParse(wrong).success).toBe(false)
  }
})

it("turns an empty field into null", () => {
  expect(optionalLine(10).parse("  ")).toBeNull()
  expect(optionalLine(10).parse("a\nb")).toBe("a b")
  expect(optionalText(10).parse("")).toBeNull()
  expect(optionalText(10).parse("a\nb")).toBe("a\nb")
  expect(optionalText(3).safeParse("four").success).toBe(false)
})
