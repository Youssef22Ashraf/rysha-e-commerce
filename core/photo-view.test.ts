import { describe, expect, it } from "vitest"

import {
  enlarge,
  fitInside,
  isOnPhoto,
  keepOnScreen,
  LARGEST_SCALE,
  wholePhoto,
  type View,
} from "./photo-view"

const phone = { width: 400, height: 800 }
const square = { width: 620, height: 620 }

describe("fitInside", () => {
  it.each([
    ["a large photo", { width: 4000, height: 3000 }, { width: 400, height: 300 }],
    ["a small photo", { width: 100, height: 100 }, { width: 400, height: 400 }],
    ["a tall photo", { width: 100, height: 400 }, { width: 200, height: 800 }],
  ])("shows the whole of %s as large as it can be", (_, photo, size) => {
    expect(fitInside(photo, phone)).toEqual(size)
  })
})

describe("enlarge", () => {
  it("keeps the part of the photo that was pressed where it is", () => {
    const pressed = { x: 60, y: -40 }
    const partAt = ({ x, y, scale }: View) => ({ x: (pressed.x - x) / scale, y: (pressed.y - y) / scale })

    const close = enlarge(wholePhoto, 2, pressed)
    expect(close).toEqual({ x: -60, y: 40, scale: 2 })
    expect(partAt(close)).toEqual(partAt(wholePhoto))
    expect(partAt(enlarge(close, 4, pressed))).toEqual(partAt(wholePhoto))
  })

  it("never makes the photo smaller than the screen or larger than it can be", () => {
    expect(enlarge(wholePhoto, 0.2, wholePhoto).scale).toBe(1)
    expect(enlarge(wholePhoto, 90, wholePhoto).scale).toBe(LARGEST_SCALE)
  })
})

describe("keepOnScreen", () => {
  it.each([
    ["leaves a photo alone that fills the screen", { x: 100, y: 0, scale: 2.5 }, { x: 100, y: 0 }],
    ["stops at the edges of the photo", { x: -900, y: 900, scale: 2.5 }, { x: -300, y: 100 }],
    [
      "keeps a photo in the middle that is smaller than the screen",
      { x: 50, y: 50, scale: 1 },
      { x: 0, y: 0 },
    ],
    ["does so for each direction", { x: 50, y: 50, scale: 1.5 }, { x: 50, y: 0 }],
  ])("%s", (_, view, place) => {
    expect(keepOnScreen(view, square, phone)).toEqual({ ...place, scale: view.scale })
  })
})

describe("isOnPhoto", () => {
  it("knows the photo from the empty space beside it", () => {
    expect(isOnPhoto({ x: 0, y: 190 }, wholePhoto, square, phone)).toBe(true)
    expect(isOnPhoto({ x: 0, y: 210 }, wholePhoto, square, phone)).toBe(false)
    expect(isOnPhoto({ x: 0, y: 210 }, { ...wholePhoto, scale: 2 }, square, phone)).toBe(true)
    expect(isOnPhoto({ x: 190, y: 0 }, { x: -50, y: 0, scale: 1 }, square, phone)).toBe(false)
    expect(isOnPhoto({ x: 0, y: 190 }, { x: 0, y: -50, scale: 1 }, square, phone)).toBe(false)
  })
})
