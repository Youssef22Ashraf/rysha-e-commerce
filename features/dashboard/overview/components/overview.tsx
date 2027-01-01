import { BarList } from "@/components/charts/bar-list"
import { ChartPanel, Panel } from "@/components/charts/chart-panel"
import { Stat, Stats } from "@/components/charts/stats"
import { TimeChart } from "@/components/charts/time-chart"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import type { Locale } from "@/core/locale"
import { NO_GOVERNORATE } from "@/core/places"
import { formatCount, formatPeriod, formatWhole } from "@/lib/format"
import { getLocale } from "@/lib/get-locale"
import { chosenPlaceName } from "@/lib/places"

import {
  addLists,
  categoryColour,
  compared,
  explained,
  MAIN_COLOUR,
  moneyTexts,
  moneyTicks,
  timeTexts,
} from "../../charts"
import { PageHead } from "../../components/page-head"
import { ReportFilters } from "../../components/report-filters"
import { ordersPage, type Choices } from "../../filters"
import { channelNames, dashboardText } from "../../text"
import { getOverview, type Overview as OverviewData } from "../queries"
import { overviewText } from "../text"
import { OrdersNow } from "./orders-now"
import { Waiting } from "./waiting"

const nameIn = (locale: Locale, { nameEn, nameAr }: { nameEn: string; nameAr: string }) =>
  locale === "ar" ? nameAr : nameEn

/** The whole shop on one page: what has to be done, how much was sold, and what, when, and to whom. */
export async function Overview({ choices }: { choices: Choices }) {
  const locale = await getLocale()
  const text = overviewText[locale]
  const data = await getOverview(choices)
  const { filter, categories, category, currencies, today } = data

  if (currencies.length === 0) {
    return (
      <>
        <PageHead title={text.title} />
        <Panel className="max-w-2xl sm:p-8">
          <h2>{text.firstTitle}</h2>
          <p className="mt-2 max-w-prose text-muted-foreground">{text.firstText}</p>
          <Button asChild className="mt-5">
            <Link href="/dashboard/orders/new">{text.firstButton}</Link>
          </Button>
        </Panel>
      </>
    )
  }

  return (
    <>
      <PageHead title={text.title} />
      <Waiting today={today} />
      <ReportFilters
        page="/dashboard"
        values={{ ...filter, category: category?.slug }}
        currencies={currencies}
        categories={categories.map((one) => ({ slug: one.slug, name: nameIn(locale, one) }))}
        written={{
          period: formatPeriod(filter.period, locale),
          before: filter.before && formatPeriod(filter.before, locale),
        }}
      />
      <Numbers data={data} locale={locale} />
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <SalesOverTime data={data} locale={locale} />
        <OrdersNow steps={today.steps} />
        {/* One category alone has nothing to be compared with. */}
        {!category && <Categories data={data} locale={locale} />}
        <WhatSells data={data} locale={locale} />
        <FromWhere data={data} locale={locale} />
        <ToWhere data={data} locale={locale} />
      </div>
    </>
  )
}

interface PartProps {
  data: OverviewData
  locale: Locale
}

function Numbers({ data: { report, filter, category }, locale }: PartProps) {
  const text = overviewText[locale]
  const { orderCount } = dashboardText[locale]
  const { totals, totalsBefore: before, received, open } = report
  const money = (amount: number) => formatWhole(amount, filter.currency, locale)
  const count = (value: number) => formatCount(value, locale)
  const isRunning = filter.isOnlyToday
  const average = ({ sales, orders }: { sales: number; orders: number }) => (orders > 0 ? sales / orders : 0)
  return (
    <Stats>
      <Stat
        isMain
        name={text.sales}
        value={money(totals.sales)}
        {...compared({ now: totals.sales, before: before?.sales, write: money, isRunning }, locale)}
      />
      <Stat
        name={text.orders}
        value={count(totals.orders)}
        {...compared({ now: totals.orders, before: before?.orders, write: count, isRunning }, locale)}
      />
      <Stat
        name={text.pieces}
        value={count(totals.pieces)}
        {...compared({ now: totals.pieces, before: before?.pieces, write: count, isRunning }, locale)}
      />
      {/* Customers order and pay more than one category at once, so these only make sense for the whole shop. */}
      {!category && (
        <Stat
          name={text.average}
          value={money(average(totals))}
          {...compared(
            { now: average(totals), before: before && average(before), write: money, isRunning },
            locale,
          )}
        />
      )}
      {!category && (
        <Stat
          name={text.received}
          value={money(received.total)}
          {...compared({ now: received.total, before: received.before, write: money, isRunning }, locale)}
        />
      )}
      {!category && (
        <Stat name={text.open} value={money(open.amount)} note={text.openNote(orderCount(open.orders))} />
      )}
    </Stats>
  )
}

function SalesOverTime({ data: { report, filter }, locale }: PartProps) {
  const text = overviewText[locale]
  const words = dashboardText[locale]
  const { currency, unit } = filter
  const { parts, partsBefore, sales, salesBefore } = report
  const time = timeTexts(parts, unit, locale)
  const timeBefore = partsBefore && timeTexts(partsBefore, unit, locale)
  const now = {
    key: "now",
    name: text.thisTime,
    colour: MAIN_COLOUR,
    amounts: sales,
    texts: moneyTexts(sales, currency, locale),
  }
  const before = salesBefore && {
    key: "before",
    name: text.before,
    colour: "var(--color-chart-before)",
    amounts: salesBefore,
    texts: moneyTexts(salesBefore, currency, locale),
  }
  // A line through one or two days shows nothing.
  const isLine = parts.length > 3
  return (
    <ChartPanel
      className="xl:col-span-2"
      title={text.overTime}
      explanation={explained(text.overTimeText(words.currency[currency]), parts, unit, locale)}
      legend={before && [now, before].map(({ name, colour }) => ({ name, colour, isLine }))}
      table={{
        head: before ? [text.day, text.thisTime, text.before] : [text.day, text.thisTime],
        rows: time.fullLabels.map((label, index) => [
          label,
          now.texts[index] ?? "",
          ...(before ? [before.texts[index] ?? ""] : []),
        ]),
      }}
    >
      <TimeChart
        kind={isLine ? "line" : "group"}
        title={text.overTime}
        series={before ? [now, before] : [now]}
        {...time}
        fullLabelsBefore={timeBefore?.fullLabels}
        ticks={moneyTicks([...sales, ...(salesBefore ?? []).slice(0, sales.length)], locale)}
      />
    </ChartPanel>
  )
}

const Empty = ({ locale }: { locale: Locale }) => (
  <p className="text-muted-foreground">{overviewText[locale].noSales}</p>
)

function Categories({ data: { report, filter }, locale }: PartProps) {
  const text = overviewText[locale]
  const words = dashboardText[locale]
  const { currency, unit, period } = filter
  const time = timeTexts(report.parts, unit, locale)
  // The largest stands at the bottom of each column, where lengths are easy to compare.
  const ranked = report.categories.toSorted((a, b) => b.total - a.total)
  const series = ranked.map((one) => ({
    key: one.slug,
    name: nameIn(locale, one),
    colour: categoryColour(one.colour),
    amounts: one.parts,
    texts: moneyTexts(one.parts, currency, locale),
  }))
  const sums = addLists(series.map(({ amounts }) => amounts))
  const sumTexts = moneyTexts(sums, currency, locale)
  return (
    <>
      <ChartPanel title={text.byCategory}>
        {ranked.length === 0 ? (
          <Empty locale={locale} />
        ) : (
          <BarList
            bars={ranked.map((one) => ({
              key: one.slug,
              name: nameIn(locale, one),
              amount: one.total,
              text: formatWhole(one.total, currency, locale),
              more: words.pieceCount(one.pieces),
              colour: categoryColour(one.colour),
              href: ordersPage({ group: "sale", category: one.slug, currency, period }),
            }))}
          />
        )}
      </ChartPanel>
      <ChartPanel
        className="xl:col-span-2"
        title={text.categoriesOverTime}
        explanation={explained(text.categoriesOverTimeText, report.parts, unit, locale)}
        legend={series.length > 0 ? series : undefined}
        table={
          series.length > 0
            ? {
                head: [text.day, ...series.map(({ name }) => name), text.all],
                rows: time.fullLabels.map((label, index) => [
                  label,
                  ...series.map(({ texts }) => texts[index] ?? ""),
                  sumTexts[index] ?? "",
                ]),
              }
            : undefined
        }
      >
        {series.length === 0 ? (
          <Empty locale={locale} />
        ) : (
          <TimeChart
            kind="stack"
            title={text.categoriesOverTime}
            series={series}
            {...time}
            ticks={moneyTicks(sums, locale)}
            totals={{ name: text.all, texts: sumTexts }}
          />
        )}
      </ChartPanel>
    </>
  )
}

function WhatSells({ data: { report, filter }, locale }: PartProps) {
  const text = overviewText[locale]
  const words = dashboardText[locale]
  return (
    <ChartPanel title={text.bestPieces}>
      {report.bestPieces.length === 0 ? (
        <Empty locale={locale} />
      ) : (
        <BarList
          bars={report.bestPieces.slice(0, 6).map(({ pieceId, titleEn, titleAr, amount, pieces }) => ({
            key: pieceId ?? "custom",
            name: pieceId ? nameIn(locale, { nameEn: titleEn, nameAr: titleAr }) : text.custom,
            amount,
            text: formatWhole(amount, filter.currency, locale),
            more: words.pieceCount(pieces),
          }))}
        />
      )}
    </ChartPanel>
  )
}

function FromWhere({ data: { report, filter, category }, locale }: PartProps) {
  const text = overviewText[locale]
  const words = dashboardText[locale]
  const { currency, period } = filter
  return (
    <ChartPanel title={text.channels}>
      {report.byChannel.length === 0 ? (
        <Empty locale={locale} />
      ) : (
        <BarList
          bars={report.byChannel.map(({ channel, amount, orders }) => ({
            key: channel,
            name: channelNames[locale][channel],
            amount,
            text: formatWhole(amount, currency, locale),
            more: words.orderCount(orders),
            href: ordersPage({ group: "sale", channel, currency, period, category: category?.slug }),
          }))}
        />
      )}
    </ChartPanel>
  )
}

const PLACES = 6

function ToWhere({ data: { report, filter, category }, locale }: PartProps) {
  const text = overviewText[locale]
  const words = dashboardText[locale]
  const { currency, period } = filter
  // When there are many places, the last row holds all the small ones together.
  const isLong = report.byPlace.length > PLACES
  const shown = report.byPlace.slice(0, isLong ? PLACES - 1 : PLACES)
  const rest = report.byPlace.slice(shown.length)
  const bars = shown.map(({ country, region, amount, orders }) => {
    const place = region ? `${country}-${region}` : country === "EG" ? NO_GOVERNORATE : country
    return {
      key: place,
      name: chosenPlaceName(place, locale),
      amount,
      text: formatWhole(amount, currency, locale),
      more: words.orderCount(orders),
      href: ordersPage({ group: "sale", place, currency, period, category: category?.slug }),
    }
  })
  const restAmount = rest.reduce((sum, { amount }) => sum + amount, 0)
  return (
    <ChartPanel title={text.places}>
      {bars.length === 0 ? (
        <Empty locale={locale} />
      ) : (
        <BarList
          bars={
            isLong
              ? [
                  ...bars,
                  {
                    key: "rest",
                    name: text.otherPlaces,
                    amount: restAmount,
                    text: formatWhole(restAmount, currency, locale),
                    more: words.orderCount(rest.reduce((sum, { orders }) => sum + orders, 0)),
                    colour: categoryColour(0),
                  },
                ]
              : bars
          }
        />
      )}
    </ChartPanel>
  )
}
