import { dayOf } from "@/core/period"
import { reportFilter, type Choices } from "@/features/dashboard/filters"
import { read } from "@/server/gate"
import { listCategories } from "@/server/pieces"
import * as reports from "@/server/reports"

export const getOverview = read("reports.see", async (reader, choices: Choices) => {
  const limits = await reports.reportLimits(reader)
  const categories = await listCategories(reader)
  const filter = reportFilter(choices, { ...limits, today: dayOf(new Date()) })
  const category = categories.find(({ slug }) => slug === filter.category)
  return {
    filter,
    category,
    categories,
    currencies: limits.currencies,
    report: await reports.overview(reader, { ...filter, categoryId: category?.id }),
    today: await reports.today(reader),
  }
})

export type Overview = Awaited<ReturnType<typeof getOverview>>
