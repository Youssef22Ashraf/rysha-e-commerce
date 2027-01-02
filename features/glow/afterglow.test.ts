import { expect, it } from "vitest"

import { charged, type Glow, glowAfter, riseOf } from "./afterglow"

/** The glow after some seconds, at a number of pictures per second. */
function wait(glow: Glow, seconds: number, isLightOn: boolean, pictures = 60) {
  for (let i = 0; i < seconds * pictures; i++) glow = glowAfter(glow, 1 / pictures, isLightOn)
  return glow
}
const shineOf = ({ charge, seen }: Glow) => charge * seen

it("shines only in the dark", () => {
  expect(shineOf(wait(charged, 5, true))).toBe(0)
  expect(shineOf(wait(charged, 2, false))).toBeGreaterThan(0.8)
})

it("fades slowly, and never completely", () => {
  const [early, later, muchLater] = [3, 20, 600].map((seconds) => shineOf(wait(charged, seconds, false)))
  expect(later).toBeLessThan(early ?? 0)
  expect(muchLater).toBeLessThan(later ?? 0)
  expect(muchLater).toBeGreaterThan(0.4)
})

it("drinks in light again when the lamp is on", () => {
  const empty = wait(charged, 600, false)
  const full = wait(empty, 6, true)
  expect(full.charge).toBeCloseTo(1, 1)
  expect(shineOf(full)).toBeCloseTo(0)
})

it("rises out of the sheet in the dark, and lies flat in the light", () => {
  const risen = wait(charged, 5, false)
  expect(riseOf(charged)).toBe(0)
  expect(riseOf(wait(charged, 0.5, false))).toBe(0)
  expect(riseOf(risen)).toBe(1)
  expect(riseOf(wait(risen, 0.1, true))).toBe(0)
})

it("looks the same on slow and on fast screens", () => {
  const [slow, fast] = [30, 120].map((pictures) => wait(charged, 4, false, pictures))
  expect(slow?.charge).toBeCloseTo(fast?.charge ?? 0)
  expect(slow?.seen).toBeCloseTo(fast?.seen ?? 0)
})
