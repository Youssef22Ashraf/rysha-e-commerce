/*
 * Days are text such as "2027-01-31", and always days in Cairo. A computer in Frankfurt would put an order from half
 * past midnight into the day before.
 */
export const timeZone = "Africa/Cairo"

export type Day = string

const inCairo = new Intl.DateTimeFormat("en-CA", {
  timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

export const dayOf = (moment: Date): Day => inCairo.format(moment)

const atNoon = (day: Day): Date => new Date(`${day}T12:00:00Z`)
const toDay = (date: Date): Day => date.toISOString().slice(0, 10)

/** Refuses days that do not exist, such as 30 February. */
export const isDay = (value: string): value is Day =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(atNoon(value).getTime()) &&
  toDay(atNoon(value)) === value

/** No order is older, and a mistyped year such as 0026 would put years of empty months into every chart. */
export const FIRST_DAY: Day = "2000-01-01"

export function addDays(day: Day, days: number): Day {
  const date = atNoon(day)
  date.setUTCDate(date.getUTCDate() + days)
  return toDay(date)
}

/** The same day in another month. The 31st becomes the last day of a shorter month. */
export function addMonths(day: Day, months: number): Day {
  const date = atNoon(`${day.slice(0, 7)}-01`)
  date.setUTCMonth(date.getUTCMonth() + months)
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
  date.setUTCDate(Math.min(Number(day.slice(8)), lastDay))
  return toDay(date)
}

export const daysBetween = (from: Day, to: Day): number =>
  Math.round((atNoon(to).getTime() - atNoon(from).getTime()) / 86_400_000)

/** Both days belong to it. */
export interface Period {
  readonly from: Day
  readonly to: Day
}

export const periodNames = [
  "today",
  "week",
  "days30",
  "month",
  "last-month",
  "days90",
  "year",
  "all",
] as const
export type PeriodName = (typeof periodNames)[number]

export const isPeriodName = (value: string | undefined): value is PeriodName =>
  periodNames.some((name) => name === value)

const startOfMonth = (day: Day): Day => `${day.slice(0, 7)}-01`

/** `first` is the day of the first order, which is where "all" starts. */
export function periodOf(name: PeriodName, today: Day, first: Day): Period {
  switch (name) {
    case "today":
      return { from: today, to: today }
    case "week":
      return { from: addDays(today, -6), to: today }
    case "days30":
      return { from: addDays(today, -29), to: today }
    case "month":
      return { from: startOfMonth(today), to: today }
    case "last-month": {
      const thisMonth = startOfMonth(today)
      return { from: addMonths(thisMonth, -1), to: addDays(thisMonth, -1) }
    }
    case "days90":
      return { from: addDays(today, -89), to: today }
    case "year":
      return { from: `${today.slice(0, 4)}-01-01`, to: today }
    case "all":
      return { from: first < today ? first : today, to: today }
  }
}

/**
 * The time that a period is compared with. This month is compared with the same days of last month, and this year with
 * the same days of last year. Everything else is compared with the days just before it.
 */
export function periodBefore({ from, to }: Period, name?: PeriodName): Period | undefined {
  if (name === "all") return undefined
  if (name === "month") return { from: addMonths(from, -1), to: addMonths(to, -1) }
  if (name === "year") return { from: addMonths(from, -12), to: addMonths(to, -12) }
  if (name === "last-month") return { from: addMonths(from, -1), to: addDays(from, -1) }
  const length = daysBetween(from, to) + 1
  return { from: addDays(from, -length), to: addDays(from, -1) }
}

export type Unit = "day" | "week" | "month"

/** A chart is easy to read with up to about 31 columns. */
export function unitFor(period: Period): Unit {
  const length = daysBetween(period.from, period.to) + 1
  if (length <= 31) return "day"
  return length <= 7 * 27 ? "week" : "month"
}

export const isWholeMonth = ({ from, to }: Period): boolean =>
  from === startOfMonth(from) && to === addDays(addMonths(from, 1), -1)

/** The first and the last part of a chart can have fewer days than the others, and then they look too small. */
export const isWholePart = (part: Period, unit: Unit): boolean =>
  unit === "day" || (unit === "week" ? daysBetween(part.from, part.to) === 6 : isWholeMonth(part))

/** The parts of a period, one for each column of a chart. The first and the last can be shorter than the others. */
export function partsOf({ from, to }: Period, unit: Unit): readonly Period[] {
  const parts: Period[] = []
  for (let start = from; start <= to;) {
    const next =
      unit === "day"
        ? addDays(start, 1)
        : unit === "week"
          ? addDays(start, 7)
          : addMonths(startOfMonth(start), 1)
    const end = addDays(next, -1)
    parts.push({ from: start, to: end < to ? end : to })
    start = next
  }
  return parts
}

export interface DayAmount {
  readonly day: Day
  readonly amount: number
}

/** Adds up the days of each part. Days outside all parts do not count. */
export const sumParts = (parts: readonly Period[], days: readonly DayAmount[]): readonly number[] =>
  parts.map(({ from, to }) =>
    days.reduce((sum, { day, amount }) => (day >= from && day <= to ? sum + amount : sum), 0),
  )

/** How much more or less than before, as a part of before: 0.25 is a quarter more. Nothing to compare gives null. */
export const changeSince = (before: number, now: number): number | null =>
  before > 0 ? (now - before) / before : null
