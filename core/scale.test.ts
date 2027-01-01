import { expect, it } from "vitest"

import { labelEvery, roundTicks } from "./scale"

it("chooses round numbers that reach over the largest value", () => {
  expect(roundTicks(1_730)).toEqual([0, 500, 1000, 1500, 2000])
  expect(roundTicks(100)).toEqual([0, 25, 50, 75, 100])
  expect(roundTicks(3)).toEqual([0, 1, 2, 3])
  expect(roundTicks(0)).toEqual([0, 1])
  for (let max = 1; max < 5_000; max += 7) {
    const ticks = roundTicks(max)
    expect(ticks.at(-1), String(max)).toBeGreaterThanOrEqual(max)
    expect(ticks.length, String(max)).toBeLessThanOrEqual(6)
    expect(ticks.every(Number.isInteger), String(max)).toBe(true)
  }
})

it("goes below zero when more money was given back than received", () => {
  expect(roundTicks(1_000, -300)).toEqual([-500, 0, 500, 1000])
  expect(roundTicks(0, -40)).toEqual([-40, -30, -20, -10, 0])
  expect(roundTicks(-5, -5)).toEqual([-6, -4, -2, 0])
})

it("leaves labels out before they touch", () => {
  expect([labelEvery(7, 8), labelEvery(31, 8), labelEvery(0, 8)]).toEqual([1, 4, 1])
})
