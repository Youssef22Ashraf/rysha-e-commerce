import { Download } from "lucide-react"

import { BarList } from "@/components/charts/bar-list"
import { ChartPanel, Panel } from "@/components/charts/chart-panel"
import { Stat, Stats } from "@/components/charts/stats"
import { TimeChart } from "@/components/charts/time-chart"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { comma, type Locale } from "@/core/locale"
import { formatMoney, money } from "@/core/money"
import { spokenNumber, type ExpenseKind, type PaymentMethod } from "@/core/order"
import { dayOf } from "@/core/period"
import { formatCount, formatDay, formatPeriod, formatWhole } from "@/lib/format"
import { getLocale } from "@/lib/get-locale"
import { addressIn } from "@/lib/pages"
import { cn } from "@/lib/utils"

import { categoryColour, compared, explained, moneyTexts, moneyTicks, timeTexts } from "../../charts"
import { CrossOut } from "../../components/cross-out"
import { PageHead } from "../../components/page-head"
import { ReportFilters } from "../../components/report-filters"
import { ordersPage, type Choices, type ReportFilter, type ShopCurrency } from "../../filters"
import { dashboardText, expenseNames, methodNames } from "../../text"
import { undoExpense } from "../actions"
import { getMoney } from "../queries"
import { moneyText } from "../text"
import { AddExpense } from "./add-expense"

type Data = Awaited<ReturnType<typeof getMoney>>

interface PartProps {
  data: Data
  locale: Locale
}

/** The same choices for the file as for the page. */
const fileAddress = ({ name, period, currency }: ReportFilter) =>
  `/dashboard/money/file?${new URLSearchParams({ ...(name ? { period: name } : period), currency })}` as const

/** Everything that came in and went out. Pounds and dollars are never added together. */
export async function Money({ choices }: { choices: Choices }) {
  const locale = await getLocale()
  const text = moneyText[locale]
  const data = await getMoney(choices)
  const { filter, currencies } = data
  return (
    <>
      <PageHead title={text.title}>
        <Button asChild variant="outline">
          <a href={addressIn(locale, fileAddress(filter))}>
            <Download aria-hidden="true" />
            {dashboardText[locale].download}
          </a>
        </Button>
        <AddExpense today={dayOf(new Date())} currency={filter.currency} />
      </PageHead>
      <ReportFilters
        page="/dashboard/money"
        values={filter}
        currencies={currencies}
        written={{
          period: formatPeriod(filter.period, locale),
          before: filter.before && formatPeriod(filter.before, locale),
        }}
      />
      <Numbers data={data} locale={locale} />
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <InAndOut data={data} locale={locale} />
        <Parts data={data} locale={locale} />
        <Entries data={data} locale={locale} />
      </div>
    </>
  )
}

function Numbers({ data: { report, filter }, locale }: PartProps) {
  const text = moneyText[locale]
  const { totals, open } = report
  const write = (amount: number) => formatWhole(amount, filter.currency, locale)
  const isRunning = filter.isOnlyToday
  const before = totals.receivedBefore !== null && totals.spentBefore !== null
  return (
    <Stats>
      <Stat
        name={text.received}
        value={write(totals.received)}
        {...compared({ now: totals.received, before: totals.receivedBefore, write, isRunning }, locale)}
      />
      <Stat
        name={text.spent}
        value={write(totals.spent)}
        {...compared(
          { now: totals.spent, before: totals.spentBefore, write, isNeutral: true, isRunning },
          locale,
        )}
      />
      <Stat
        name={text.left}
        value={write(totals.received - totals.spent)}
        note={
          before
            ? dashboardText[locale].was(write((totals.receivedBefore ?? 0) - (totals.spentBefore ?? 0)))
            : text.leftNote
        }
      />
      <Stat
        name={text.open}
        value={write(open.amount)}
        note={
          <Link
            href={ordersPage({ group: "to-collect", currency: filter.currency })}
            className="inline-block py-1 text-link"
          >
            {text.openNote(dashboardText[locale].orderCount(open.orders))}
          </Link>
        }
      />
    </Stats>
  )
}

function InAndOut({ data: { report, filter }, locale }: PartProps) {
  const text = moneyText[locale]
  const { currency, unit } = filter
  const { parts, received, spent } = report
  const time = timeTexts(parts, unit, locale)
  const series = [
    { key: "in", name: text.received, colour: categoryColour(2), amounts: received },
    { key: "out", name: text.spent, colour: categoryColour(1), amounts: spent },
  ].map((one) => ({ ...one, texts: moneyTexts(one.amounts, currency, locale) }))
  return (
    <ChartPanel
      className="xl:col-span-2"
      title={text.overTime}
      explanation={explained(
        text.overTimeText(dashboardText[locale].currency[currency]),
        parts,
        unit,
        locale,
      )}
      legend={series.map(({ name, colour }) => ({ name, colour }))}
      table={{
        head: [text.day, ...series.map(({ name }) => name)],
        rows: time.fullLabels.map((label, index) => [
          label,
          ...series.map(({ texts }) => texts[index] ?? ""),
        ]),
      }}
    >
      <TimeChart
        kind="group"
        title={text.overTime}
        series={series}
        {...time}
        ticks={moneyTicks([...received, ...spent], locale)}
      />
    </ChartPanel>
  )
}

function Parts({ data: { report, filter }, locale }: PartProps) {
  const text = moneyText[locale]
  const bar = (key: string, name: string, amount: number, colour: number) => ({
    key,
    name,
    amount,
    text: formatWhole(amount, filter.currency, locale),
    colour: categoryColour(colour),
  })
  const methods = report.byMethod.filter(({ amount }) => amount !== 0)
  return (
    <>
      <ChartPanel title={text.byMethod}>
        {methods.length === 0 ? (
          <p className="text-muted-foreground">{text.nothingReceived}</p>
        ) : (
          <BarList
            bars={methods.map(({ method, amount }) => bar(method, methodNames[locale][method], amount, 2))}
          />
        )}
      </ChartPanel>
      <ChartPanel title={text.byKind}>
        {report.byKind.length === 0 ? (
          <p className="text-muted-foreground">{text.nothingSpent}</p>
        ) : (
          <BarList
            bars={report.byKind.map(({ kind, amount }) => bar(kind, expenseNames[locale][kind], amount, 1))}
          />
        )}
      </ChartPanel>
    </>
  )
}

/** A way to pay and a kind of spending never have the same name. */
export const entryName = (what: PaymentMethod | ExpenseKind, locale: Locale): string =>
  ({ ...methodNames[locale], ...expenseNames[locale] })[what]

function Entries({ data: { report, filter, hasMoreEntries }, locale }: PartProps) {
  const text = moneyText[locale]
  const { entries } = report
  return (
    <Panel className="xl:col-span-2">
      <h2>{text.entries}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {entries.length === 0 ? text.noEntries : text.entriesText}
        {hasMoreEntries && ` ${text.onlyNewest(formatCount(entries.length, locale))}`}
      </p>
      <ul className="mt-2 divide-y">
        {entries.map((entry) => (
          <Entry key={entry.id} entry={entry} currency={filter.currency} locale={locale} />
        ))}
      </ul>
    </Panel>
  )
}

interface EntryProps {
  entry: Data["report"]["entries"][number]
  currency: ShopCurrency
  locale: Locale
}

function Entry({ entry, currency, locale }: EntryProps) {
  const text = moneyText[locale]
  const { id, day, type, what, amount, note, orderNumber, customer, isUndone } = entry
  const written = formatMoney(money(amount, currency), locale)
  const details = [formatDay(day, locale), type === "back" ? text.givenBack : null, note].filter(
    (part) => part !== null,
  )
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
      <span className={cn("min-w-0 grow basis-48", isUndone && "text-muted-foreground line-through")}>
        <span className="block font-medium">{entryName(what, locale)}</span>
        <span className="block text-sm text-muted-foreground">
          <bdi>{details.join(comma[locale])}</bdi>
        </span>
      </span>
      {orderNumber && (
        <span className="min-w-0 basis-56 text-sm max-sm:order-last max-sm:basis-full">
          <Link href={`/dashboard/orders/${orderNumber}`} className="inline-block py-1 text-link">
            {text.order(spokenNumber(orderNumber))}
          </Link>
          {customer && (
            <>
              {comma[locale]}
              <bdi>{customer}</bdi>
            </>
          )}
        </span>
      )}
      {type === "spent" && !isUndone && (
        <CrossOut door={undoExpense} id={id} about={written} question={text.spentUndoQuestion} />
      )}
      {isUndone && <span className="text-sm text-muted-foreground">{dashboardText[locale].crossedOut}</span>}
      {/* A plus or a minus says it as well, so nobody needs the colour. */}
      <span
        dir="ltr"
        className={cn(
          "w-36 shrink-0 text-end font-medium tabular-nums max-sm:w-auto",
          isUndone ? "text-muted-foreground line-through" : type === "in" && "text-good",
        )}
      >
        {type === "in" ? "+" : "−"} <bdi>{written}</bdi>
      </span>
    </li>
  )
}
