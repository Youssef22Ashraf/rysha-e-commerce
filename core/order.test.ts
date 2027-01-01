import { describe, expect, it } from "vitest"

import {
  canMove,
  isLost,
  isOpen,
  lostSteps,
  movesFrom,
  openAmount,
  openSteps,
  orderSteps,
  paymentState,
  spokenNumber,
  subtotalOf,
} from "./order"

describe("the way of an order", () => {
  it("leads from new to every other step", () => {
    const reached = new Set(["new"] as (typeof orderSteps)[number][])
    for (const step of reached) for (const next of movesFrom(step).next) reached.add(next)
    expect(reached).toEqual(new Set(orderSteps))
  })

  it("goes back exactly to a step that leads here", () => {
    for (const step of orderSteps) {
      const { back } = movesFrom(step)
      if (back) expect(movesFrom(back).next, step).toContain(step)
    }
  })

  it("never leaves a lost order", () => {
    for (const step of lostSteps) for (const to of orderSteps) expect(canMove(step, to)).toBe(false)
  })

  it("does not skip steps, and a piece on its way cannot be cancelled", () => {
    expect(canMove("new", "confirmed")).toBe(true)
    expect(canMove("confirmed", "new")).toBe(true)
    expect(canMove("new", "sent")).toBe(false)
    expect(canMove("sent", "cancelled")).toBe(false)
    expect(canMove("ready", "delivered")).toBe(true)
  })

  it("knows which orders still need work", () => {
    expect(orderSteps.filter(isOpen)).toEqual(openSteps)
    expect(orderSteps.filter(isLost)).toEqual(lostSteps)
  })
})

describe("the money of an order", () => {
  it("adds up the lines", () => {
    expect(subtotalOf([])).toBe(0)
    expect(
      subtotalOf([
        { unitPrice: 350_50, quantity: 2 },
        { unitPrice: 99_99, quantity: 1 },
      ]),
    ).toBe(800_99)
  })

  it("says what is still open", () => {
    const order = { step: "new", total: 100, paid: 0, keepsRest: false } as const
    expect(paymentState(order)).toBe("unpaid")
    expect(paymentState({ ...order, paid: 40 })).toBe("part")
    expect(paymentState({ ...order, step: "delivered", paid: 100 })).toBe("paid")
    expect(paymentState({ ...order, step: "cancelled", paid: 40 })).toBe("give-back")
    expect(paymentState({ ...order, step: "returned", paid: 40, keepsRest: true })).toBe("kept")
    expect(paymentState({ ...order, step: "returned" })).toBe("nothing")
    expect([
      openAmount("new", 100, 40),
      openAmount("new", 100, 120),
      openAmount("cancelled", 100, 0),
    ]).toEqual([60, 0, 0])
  })
})

it("writes an order number in two parts", () => {
  expect(spokenNumber("48217350")).toBe("4821 7350")
})
