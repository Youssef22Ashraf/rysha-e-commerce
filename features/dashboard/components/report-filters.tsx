"use client"

import { useRouter } from "next/navigation"
import { useOptimistic, useState, useTransition } from "react"

import { Button } from "@/components/ui/button"
import { Field, Input, Select } from "@/components/ui/field"
import { translated } from "@/core/locale"
import { periodNames, type Period, type PeriodName } from "@/core/period"
import { addressIn, type DashboardPage } from "@/lib/pages"
import { useLocale } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

import type { ShopCurrency } from "../filters"
import { dashboardText } from "../text"

const filterText = translated({
  en: {
    time: "Time",
    own: "Choose the days",
    from: "From",
    to: "To",
    show: "Show",
    currency: "Currency",
    category: "Category",
    allCategories: "All categories",
    comparedWith: (time: string) => `, compared with ${time}`,
    periods: {
      today: "Today",
      week: "Last 7 days",
      days30: "Last 30 days",
      month: "This month",
      "last-month": "Last month",
      days90: "Last 90 days",
      year: "This year",
      all: "Since the beginning",
    } satisfies Record<PeriodName, string>,
  },
  ar: {
    time: "الفترة",
    own: "اختر الأيام",
    from: "من",
    to: "إلى",
    show: "اعرض",
    currency: "العملة",
    category: "الفئة",
    allCategories: "كل الفئات",
    comparedWith: (time: string) => `، مقارنة بالفترة ${time}`,
    periods: {
      today: "اليوم",
      week: "آخر 7 أيام",
      days30: "آخر 30 يومًا",
      month: "هذا الشهر",
      "last-month": "الشهر الماضي",
      days90: "آخر 90 يومًا",
      year: "هذه السنة",
      all: "منذ البداية",
    },
  },
})

interface Values {
  readonly name: PeriodName | undefined
  readonly period: Period
  readonly currency: ShopCurrency
  readonly category?: string
}

interface ReportFiltersProps {
  page: DashboardPage
  values: Values
  currencies: readonly ShopCurrency[]
  categories?: readonly { readonly slug: string; readonly name: string }[]
  /** The chosen days as people read them, and the days before them. */
  written: { readonly period: string; readonly before: string | undefined }
}

/** One row above all charts. Everything below it follows at once. */
export function ReportFilters({ page, values, currencies, categories, written }: ReportFiltersProps) {
  const locale = useLocale()
  const text = filterText[locale]
  const router = useRouter()
  const [isPending, start] = useTransition()
  const [shown, show] = useOptimistic(values)
  // Somebody wants to choose the days, but has not done it yet. The wish ends when the page shows another time, and it
  // does not come back with the "Back" of the browser.
  const time = `${values.name} ${values.period.from} ${values.period.to}`
  const [wantsOwn, setWantsOwn] = useState<string>()
  if (wantsOwn !== undefined && wantsOwn !== time) setWantsOwn(undefined)
  const isOwn = shown.name === undefined || wantsOwn === time

  const choose = (change: Partial<Values>) => {
    const { name, period, currency, category } = { ...shown, ...change }
    const choices = new URLSearchParams(name ? { period: name } : { from: period.from, to: period.to })
    if (currency !== currencies[0]) choices.set("currency", currency)
    if (category) choices.set("category", category)
    start(() => {
      show({ name, period, currency, category })
      router.push(addressIn(locale, `${page}?${choices}`), { scroll: false })
    })
  }

  return (
    <div className="mb-6" aria-busy={isPending}>
      <div className="flex flex-wrap items-end gap-3">
        <Field label={text.time} className="w-full sm:w-48">
          {(field) => (
            <Select
              {...field}
              value={isOwn ? "own" : shown.name}
              onChange={({ currentTarget: { value } }) => {
                setWantsOwn(value === "own" ? time : undefined)
                const name = periodNames.find((known) => known === value)
                if (name) choose({ name })
              }}
            >
              {periodNames.map((name) => (
                <option key={name} value={name}>
                  {text.periods[name]}
                </option>
              ))}
              <option value="own">{text.own}</option>
            </Select>
          )}
        </Field>
        {isOwn && (
          <form
            className="flex w-full items-end gap-3 sm:w-auto"
            onSubmit={(event) => {
              event.preventDefault()
              const data = new FormData(event.currentTarget)
              const [from, to] = [data.get("from"), data.get("to")]
              if (typeof from === "string" && typeof to === "string" && from && to) {
                choose({ name: undefined, period: { from, to } })
              }
            }}
          >
            {(["from", "to"] as const).map((end) => (
              <Field key={end} label={text[end]} className="grow">
                {(field) => (
                  <Input
                    {...field}
                    // Another time brings other days into the fields.
                    key={values.period[end]}
                    type="date"
                    name={end}
                    defaultValue={values.period[end]}
                    required
                  />
                )}
              </Field>
            ))}
            <Button type="submit" variant="outline" className="px-4">
              {text.show}
            </Button>
          </form>
        )}
        {categories && (
          <Field label={text.category} className="min-w-0 grow sm:w-44 sm:grow-0">
            {(field) => (
              <Select
                {...field}
                value={shown.category ?? ""}
                onChange={({ currentTarget: { value } }) => choose({ category: value || undefined })}
              >
                <option value="">{text.allCategories}</option>
                {categories.map(({ slug, name }) => (
                  <option key={slug} value={slug}>
                    {name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}
        {currencies.length > 1 && (
          <Field label={text.currency} className="min-w-0 grow sm:w-44 sm:grow-0">
            {(field) => (
              <Select
                {...field}
                value={shown.currency}
                onChange={({ currentTarget: { value } }) =>
                  choose({ currency: currencies.find((known) => known === value) })
                }
              >
                {currencies.map((currency) => (
                  <option key={currency} value={currency}>
                    {dashboardText[locale].currency[currency]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}
      </div>
      <p className={cn("mt-2 text-sm text-muted-foreground", isPending && "opacity-50")} aria-live="polite">
        <span className="font-medium text-foreground">{written.period}</span>
        {written.before && text.comparedWith(written.before)}
      </p>
    </div>
  )
}
