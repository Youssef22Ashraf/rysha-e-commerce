import { expect, it } from "vitest"

import { addressIn, pageOf } from "./pages"

it("adds the language to the address, but not for English", () => {
  expect(addressIn("en", "/shop?size=30x40")).toBe("/shop?size=30x40")
  expect(addressIn("ar", "/shop?size=30x40")).toBe("/ar/shop?size=30x40")
  expect(addressIn("en", "/")).toBe("/")
  expect(addressIn("ar", "/")).toBe("/ar")
  expect(addressIn("ar", "/?name=Sara")).toBe("/ar?name=Sara")
})

it("finds the page of an address in any language", () => {
  expect(["/shop", "/en/shop", "/ar/shop"].map(pageOf)).toEqual(["/shop", "/shop", "/shop"])
  expect(["/", "/en", "/ar"].map(pageOf)).toEqual(["/", "/", "/"])
  expect(pageOf("/art")).toBe("/art")
})
