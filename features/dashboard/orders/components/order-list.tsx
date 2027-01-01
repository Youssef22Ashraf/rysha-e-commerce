import { Download, Plus } from "lucide-react"

import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { comma, type Locale } from "@/core/locale"
import { formatMoney, money } from "@/core/money"
import { isOpen, openAmount, paymentState, spokenNumber } from "@/core/order"
import { dayOf, type Day } from "@/core/period"
import { formatDay, formatPeriod, formatWhole } from "@/lib/format"
import { getLocale } from "@/lib/get-locale"
import { addressIn } from "@/lib/pages"
import { chosenPlaceName, placeName } from "@/lib/places"
import { cn } from "@/lib/utils"

import { PageHead } from "../../components/page-head"
import { Pager } from "../../components/pager"
import { StepBadge } from "../../components/step-badge"
import type { Choices } from "../../filters"
import { dashboardText, paymentStateNames } from "../../text"
import { getOrders } from "../queries"
import { ordersText } from "../text"
import { OrderFilters } from "./order-filters"

type Data = Awaited<ReturnType<typeof getOrders>>

/** Every order, the newest first. One click opens it. */
export async function OrderList({ choices }: { choices: Choices }) {
  const locale = await getLocale()
  const text = ordersText[locale]
  const words = dashboardText[locale]
  const { rows, totals, count, filter, categories, perPage, canDownload } = await getOrders(choices)
  const today = dayOf(new Date())
  const category = categories.find(({ id }) => id === filter.categoryId)
  const shown = {
    q: filter.words,
    group: filter.group,
    category: category?.slug,
    channel: filter.channel,
    currency: filter.currency,
    place: filter.place,
    from: filter.period?.from,
    to: filter.period?.to,
  }
  const kept = Object.entries(shown).filter((entry): entry is [string, string] => entry[1] !== undefined)
  const counted = words.orderCount(count)
  const file = `/dashboard/orders/file?${new URLSearchParams(kept)}` as const
  return (
    <>
      <PageHead
        title={text.title}
        text={
          count > 0 &&
          // Only owners see what all orders together are worth.
          (totals
            ? text.sums(
                counted,
                totals.map(({ currency, total }) => formatWhole(total, currency, locale)).join(comma[locale]),
              )
            : counted)
        }
      >
        <Button asChild>
          <Link href="/dashboard/orders/new">
            <Plus aria-hidden="true" />
            {text.add}
          </Link>
        </Button>
        {canDownload && count > 0 && (
          <Button asChild variant="outline">
            <a href={addressIn(locale, file)}>
              <Download aria-hidden="true" />
              {words.download}
            </a>
          </Button>
        )}
      </PageHead>
      <OrderFilters
        choices={shown}
        categories={categories.map(({ slug, nameEn, nameAr }) => ({
          slug,
          name: locale === "ar" ? nameAr : nameEn,
        }))}
        extras={extrasOf(filter, locale)}
      />
      {rows.length === 0 ? (
        <div className="rounded-lg border bg-card px-5 py-10 text-center">
          <p>{kept.length > 0 ? text.nothing : text.nothingYet}</p>
          {kept.length > 0 && (
            <Link href="/dashboard/orders" className="mt-2 inline-block py-2 text-link">
              {text.clear}
            </Link>
          )}
        </div>
      ) : (
        <Rows rows={rows} today={today} locale={locale} />
      )}
      <Pager
        page="/dashboard/orders"
        choices={Object.fromEntries(kept)}
        current={filter.page}
        hasMore={count > filter.page * perPage}
      />
    </>
  )
}

/** Choices that a chart made, and that have no field of their own. */
function extrasOf({ period, place, currency }: Data["filter"], locale: Locale) {
  return [
    ...(period ? [{ names: ["from", "to"] as const, text: formatPeriod(period, locale) }] : []),
    ...(place ? [{ names: ["place"] as const, text: chosenPlaceName(place, locale) }] : []),
    ...(currency ? [{ names: ["currency"] as const, text: dashboardText[locale].currency[currency] }] : []),
  ]
}

const columns =
  "md:grid md:grid-cols-[6.5rem_minmax(0,1fr)_minmax(0,1.4fr)_10.5rem_8.5rem] md:items-center md:gap-x-5"

function Rows({ rows, today, locale }: { rows: Data["rows"]; today: Day; locale: Locale }) {
  const text = ordersText[locale]
  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      {/* Only for the eyes: on a phone the rows have no columns, and each row says everything by itself. */}
      <div
        aria-hidden="true"
        className={cn("border-b px-4 py-2.5 text-sm text-muted-foreground max-md:hidden", columns)}
      >
        <span>{text.order}</span>
        <span>{text.customer}</span>
        <span>{text.what}</span>
        <span>{text.stateColumn}</span>
        <span className="text-end">{text.total}</span>
      </div>
      <ul className="divide-y">
        {rows.map((order) => (
          <li key={order.id}>
            <Row order={order} today={today} locale={locale} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function Row({ order, today, locale }: { order: Data["rows"][number]; today: Day; locale: Locale }) {
  const text = ordersText[locale]
  const { number, step, currency, total, paid, dueOn, pieces, lines } = order
  const isLate = dueOn !== null && dueOn < today && isOpen(step)
  const state = paymentState(order)
  const left = openAmount(step, total, paid)
  return (
    <Link href={`/dashboard/orders/${number}`} className={cn("block px-4 py-3.5 hover:bg-accent", columns)}>
      <span className="flex items-baseline justify-between gap-3 md:block">
        <bdi className="font-medium tabular-nums">{spokenNumber(number)}</bdi>
        <span className="block text-sm text-muted-foreground">
          {formatDay(dayOf(order.placedAt), locale)}
        </span>
      </span>
      <span className="mt-1 block min-w-0 md:mt-0">
        <span className="block truncate font-medium">
          <bdi>{order.customer ?? "…"}</bdi>
        </span>
        <span className="block truncate text-sm text-muted-foreground max-md:hidden">
          {placeName(order.country, order.region, locale)}
        </span>
      </span>
      <span className="block min-w-0">
        <span className="block truncate">
          <bdi>{locale === "ar" ? order.titleAr : order.titleEn}</bdi>
          {lines > 1 && ` ${text.andMore(lines - 1)}`}
        </span>
        <span className="block text-sm text-muted-foreground max-md:hidden">
          {dashboardText[locale].pieceCount(pieces)}
        </span>
      </span>
      <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 md:mt-0 md:block">
        <StepBadge step={step} locale={locale} />
        {dueOn && isOpen(step) && (
          <span
            className={cn(
              "block text-sm md:mt-1",
              isLate ? "font-medium text-alert" : "text-muted-foreground",
            )}
          >
            {isLate ? text.late : text.due}: {formatDay(dueOn, locale)}
          </span>
        )}
      </span>
      <span className="mt-2 flex items-baseline justify-between gap-3 md:mt-0 md:block md:text-end">
        <span className="block font-medium tabular-nums">{formatMoney(money(total, currency), locale)}</span>
        <span
          className={cn(
            "block text-sm",
            state === "paid" ? "text-good" : state === "give-back" ? "text-alert" : "text-muted-foreground",
          )}
        >
          {state === "part"
            ? text.left(formatWhole(left, currency, locale))
            : paymentStateNames[locale][state]}
        </span>
      </span>
    </Link>
  )
}
