import { describe, expect, it } from "vitest"

import {
  addDays,
  addMonths,
  changeSince,
  dayOf,
  daysBetween,
  isDay,
  isPeriodName,
  isWholePart,
  partsOf,
  periodBefore,
  periodNames,
  periodOf,
  sumParts,
  unitFor,
  type Unit,
} from "./period"

const today = "2027-03-31"
const first = "2026-11-05"

describe("days", () => {
  it("are days in Cairo, in winter and in summer", () => {
    expect(dayOf(new Date("2027-01-01T21:59:00Z"))).toBe("2027-01-01")
    expect(dayOf(new Date("2027-01-01T22:00:00Z"))).toBe("2027-01-02")
    expect(dayOf(new Date("2027-07-01T21:00:00Z"))).toBe("2027-07-02")
  })

  it("must exist", () => {
    expect(["2027-02-28", "2028-02-29"].every(isDay)).toBe(true)
    expect(["2027-02-29", "2027-13-01", "27-01-01", "", "2027-01-01T00:00"].some(isDay)).toBe(false)
  })

  it("can be counted, also over the end of a year", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01")
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28")
    expect(daysBetween("2026-12-30", "2027-01-02")).toBe(3)
    expect(addMonths("2027-03-31", -1)).toBe("2027-02-28")
    expect(addMonths("2026-12-15", 1)).toBe("2027-01-15")
  })
})

describe("periods", () => {
  it("end today, except last month", () => {
    const periods = Object.fromEntries(periodNames.map((name) => [name, periodOf(name, today, first)]))
    expect(periods).toEqual({
      today: { from: "2027-03-31", to: today },
      week: { from: "2027-03-25", to: today },
      days30: { from: "2027-03-02", to: today },
      month: { from: "2027-03-01", to: today },
      "last-month": { from: "2027-02-01", to: "2027-02-28" },
      days90: { from: "2027-01-01", to: today },
      year: { from: "2027-01-01", to: today },
      all: { from: first, to: today },
    })
    expect(periodOf("all", today, "2030-01-01")).toEqual({ from: today, to: today })
  })

  it("are compared with a fair time before", () => {
    const before = (name: (typeof periodNames)[number]) => periodBefore(periodOf(name, today, first), name)
    expect(before("today")).toEqual({ from: "2027-03-30", to: "2027-03-30" })
    expect(before("week")).toEqual({ from: "2027-03-18", to: "2027-03-24" })
    expect(before("month")).toEqual({ from: "2027-02-01", to: "2027-02-28" })
    expect(before("last-month")).toEqual({ from: "2027-01-01", to: "2027-01-31" })
    expect(before("year")).toEqual({ from: "2026-01-01", to: "2026-03-31" })
    expect(before("all")).toBeUndefined()
    expect(periodBefore({ from: "2027-01-10", to: "2027-01-11" })).toEqual({
      from: "2027-01-08",
      to: "2027-01-09",
    })
  })

  it("have names", () => {
    expect(isPeriodName("week")).toBe(true)
    expect(isPeriodName("century")).toBe(false)
    expect(isPeriodName(undefined)).toBe(false)
  })
})

describe("the columns of a chart", () => {
  it("are days, weeks or months, and never too many", () => {
    for (const name of periodNames) {
      const period = periodOf(name, today, "2025-01-01")
      expect(partsOf(period, unitFor(period)).length, name).toBeLessThanOrEqual(31)
    }
    expect(unitFor({ from: "2027-01-01", to: "2027-01-31" })).toBe("day")
    expect(unitFor({ from: "2027-01-01", to: "2027-02-01" })).toBe("week")
    expect(unitFor({ from: "2026-01-01", to: "2026-12-31" })).toBe("month")
  })

  it("cover every day exactly once", () => {
    for (const unit of ["day", "week", "month"] as const) {
      const parts = partsOf({ from: "2026-11-05", to: "2027-02-10" }, unit)
      expect(parts[0]?.from).toBe("2026-11-05")
      expect(parts.at(-1)?.to).toBe("2027-02-10")
      parts.slice(1).forEach(({ from }, index) => expect(from).toBe(addDays(parts[index]?.to ?? "", 1)))
    }
    expect(partsOf({ from: "2026-12-20", to: "2027-02-10" }, "month")).toEqual([
      { from: "2026-12-20", to: "2026-12-31" },
      { from: "2027-01-01", to: "2027-01-31" },
      { from: "2027-02-01", to: "2027-02-10" },
    ])
  })

  it("know when they have fewer days than the others", () => {
    const short = (from: string, to: string, unit: Unit) =>
      partsOf({ from, to }, unit).map((part) => isWholePart(part, unit))
    expect(short("2026-12-20", "2027-02-10", "month")).toEqual([false, true, false])
    expect(short("2027-01-01", "2027-01-14", "week")).toEqual([true, true])
    expect(short("2027-01-01", "2027-01-15", "week")).toEqual([true, true, false])
    expect(short("2027-01-01", "2027-01-02", "day")).toEqual([true, true])
  })

  it("add up their days", () => {
    const parts = partsOf({ from: "2027-01-01", to: "2027-01-10" }, "week")
    const days = [
      { day: "2026-12-31", amount: 1000 },
      { day: "2027-01-01", amount: 1 },
      { day: "2027-01-07", amount: 2 },
      { day: "2027-01-08", amount: 4 },
    ]
    expect(sumParts(parts, days)).toEqual([3, 4])
  })
})

it("compares with the time before", () => {
  expect(changeSince(200, 250)).toBe(0.25)
  expect(changeSince(200, 100)).toBe(-0.5)
  expect(changeSince(0, 100)).toBeNull()
})
