import { dayOf } from "@/core/period"
import { reportFilter, type Choices } from "@/features/dashboard/filters"
import { read, readFile, type Reader } from "@/server/gate"
import * as money from "@/server/money"
import { reportLimits } from "@/server/reports"

async function filterOf(reader: Reader, choices: Choices) {
  const limits = await reportLimits(reader)
  return { filter: reportFilter(choices, { ...limits, today: dayOf(new Date()) }), ...limits }
}

export const getMoney = read("money.see", async (reader, choices: Choices) => {
  const { filter, currencies } = await filterOf(reader, choices)
  const report = await money.moneyReport(reader, filter)
  return { filter, currencies, report, hasMoreEntries: report.entries.length === money.NEWEST_ENTRIES }
})

export const getMoneyFile = readFile("money.see", async (reader, choices: Choices) => {
  const { filter } = await filterOf(reader, choices)
  return { filter, entries: await money.listEntries(reader, filter.currency, filter.period, 20_000) }
})
