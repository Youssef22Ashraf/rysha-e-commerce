import { expect, it } from "vitest"

import { catalogText, pieceText } from "./text"

it("counts one piece and many pieces", () => {
  expect([0, 1, 2].map(pieceText.en.pieces)).toEqual(["0 pieces", "1 piece", "2 pieces"])
  expect([1, 2].map(catalogText.en.show)).toEqual(["Show 1 piece", "Show 2 pieces"])
})
