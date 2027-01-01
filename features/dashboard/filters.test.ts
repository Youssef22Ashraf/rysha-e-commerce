import { expect, it } from "vitest"

import { orderFilter, ordersPage, reportFilter } from "./filters"

const limits = { today: "2027-01-15", first: "2026-03-01", currencies: ["EGP"] } as const
const report = (choices: Record<string, string>) => reportFilter(choices, limits)

it("keeps the days of a report inside the time in which something can have happened", () => {
  expect(report({ from: "2026-12-01", to: "2026-12-31" }).period).toEqual({
    from: "2026-12-01",
    to: "2026-12-31",
  })
  // In the wrong order, in the future, and with a year that somebody forgot to finish.
  expect(report({ from: "2026-12-31", to: "2026-12-01" }).period.from).toBe("2026-12-01")
  expect(report({ from: "2027-01-01", to: "2030-01-01" }).period.to).toBe("2027-01-15")
  expect(report({ from: "0026-01-01", to: "2026-12-01" }).period.from).toBe("2000-01-01")
})

it("falls back to the last 30 days when the days make no sense", () => {
  for (const [from, to] of [
    ["2028-01-01", "2028-02-01"],
    ["0001-01-01", "0026-01-01"],
    ["2026-02-30", "2026-03-01"],
    ["yesterday", "today"],
  ] as const) {
    expect(report({ from, to }), from).toMatchObject({ name: "days30", period: { to: "2027-01-15" } })
  }
  expect(report({ from: "2026-12-01" }).name).toBe("days30")
})

it("knows that today is not over", () => {
  expect(report({ period: "today" }).isOnlyToday).toBe(true)
  expect(report({ period: "week" }).isOnlyToday).toBe(false)
})

it("reads the choices of the list, and drops everything that it does not know", () => {
  const categories = [{ id: "1", slug: "islamic" }]
  const list = (choices: Record<string, string>) => orderFilter(choices, categories)
  expect(list({ q: " ٠١٠٠ ١٢٣ ", place: "EG-none", group: "sale", category: "islamic" })).toMatchObject({
    words: "0100 123",
    place: "EG-none",
    group: "sale",
    categoryId: "1",
    page: 1,
  })
  const nothing = list({ q: " ", place: "XX-none", group: "x", category: "x", currency: "GBP", page: "-1" })
  expect(Object.entries(nothing).filter(([, value]) => value !== undefined)).toEqual([["page", 1]])
  // The list also shows orders that are promised for later, so here the days may lie in the future.
  expect(list({ from: "2027-01-01", to: "2030-01-01" }).period?.to).toBe("2030-01-01")
})

it("writes the address behind a number of a chart", () => {
  expect(
    ordersPage({ group: "sale", channel: "market", period: { from: "2026-12-01", to: "2026-12-31" } }),
  ).toBe("/dashboard/orders?group=sale&channel=market&from=2026-12-01&to=2026-12-31")
  expect(ordersPage({})).toBe("/dashboard/orders")
})
