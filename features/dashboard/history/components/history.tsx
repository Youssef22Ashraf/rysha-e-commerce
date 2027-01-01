import { Panel } from "@/components/charts/chart-panel"
import { comma, type Locale } from "@/core/locale"
import { formatMoney, money } from "@/core/money"
import { expenseKinds } from "@/core/order"
import { isDay } from "@/core/period"
import { roles } from "@/core/permissions"
import { formatCount, formatDay, formatMoment } from "@/lib/format"
import { getLocale } from "@/lib/get-locale"

import { PageHead } from "../../components/page-head"
import { Pager } from "../../components/pager"
import { dashboardText, expenseNames, roleNames } from "../../text"
import { getHistory, type HistoryLine } from "../queries"
import { historyText } from "../text"

/** Who changed what, the newest first. */
export async function History({ page }: { page: number }) {
  const locale = await getLocale()
  const text = historyText[locale]
  const { lines, hasMore } = await getHistory(page)
  return (
    <>
      <PageHead title={text.title} text={text.text} />
      <Panel className="max-w-4xl">
        {lines.length === 0 ? (
          <p>{text.nothing}</p>
        ) : (
          <ol className="divide-y">
            {lines.map((line) => (
              <Line key={line.id} line={line} locale={locale} />
            ))}
          </ol>
        )}
      </Panel>
      <div className="max-w-4xl">
        <Pager page="/dashboard/history" current={page} hasMore={hasMore} />
      </div>
    </>
  )
}

const isKnown = <T extends string>(known: readonly T[], value: unknown): value is T =>
  known.some((one) => one === value)

/** The database gives back whatever was written down then. */
const valuesOf = (written: unknown): Readonly<Record<string, unknown>> =>
  typeof written === "object" && written !== null ? { ...written } : {}

function Line({
  line: { at, who, action, subject, before, after },
  locale,
}: {
  line: HistoryLine
  locale: Locale
}) {
  const text = historyText[locale]
  const arrow = locale === "ar" ? "←" : "→"
  const title = Object.entries(text.actions).find(([known]) => known === action)?.[1] ?? action
  // Spending has a kind and no name of its own.
  const name = isKnown(expenseKinds, subject) ? expenseNames[locale][subject] : subject
  const [was, is] = [valuesOf(before), valuesOf(after)]
  const changes = Object.entries(text.fields).flatMap(([field, label]) => {
    const [old, now] = [was[field], is[field]]
    if (old === now) return []
    const write = (value: unknown) =>
      writeValue({ field, value, currency: is.currency ?? was.currency }, locale)
    const isBoth = old !== undefined && now !== undefined
    return [`${label}: ${isBoth ? `${write(old)} ${arrow} ${write(now)}` : write(now ?? old)}`]
  })
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
      <div className="min-w-0 basis-96 max-sm:basis-full">
        <p>
          <span className="font-medium">{title}</span>
          {name && (
            <>
              : <bdi>{name}</bdi>
            </>
          )}
        </p>
        {changes.length > 0 && <p className="text-sm text-muted-foreground">{changes.join(comma[locale])}</p>}
      </div>
      <p className="text-sm text-muted-foreground">
        <bdi>{who ?? text.somebody}</bdi>
        {comma[locale]}
        {formatMoment(at, locale)}
      </p>
    </li>
  )
}

interface Written {
  readonly field: string
  readonly value: unknown
  readonly currency: unknown
}

function writeValue({ field, value, currency }: Written, locale: Locale): string {
  const text = historyText[locale]
  const { yes, no } = dashboardText[locale]
  if (typeof value === "boolean") return value ? yes : no
  if (field === "available") return typeof value === "number" ? formatCount(value, locale) : text.madeToOrder
  if (value === null) return text.noPrice
  if (typeof value === "number") {
    const isDollars = field === "priceUsd" || currency === "USD"
    return formatMoney(money(value, isDollars ? "USD" : "EGP"), locale)
  }
  if (isKnown(roles, value)) return roleNames[locale][value].name
  return typeof value === "string" ? (isDay(value) ? formatDay(value, locale) : value) : ""
}
