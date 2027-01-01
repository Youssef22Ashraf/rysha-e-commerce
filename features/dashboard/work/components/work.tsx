import Image from "next/image"

import { Panel } from "@/components/charts/chart-panel"
import { Cartouche } from "@/components/hieroglyphs/cartouche"
import { Link } from "@/components/link"
import { writeName } from "@/core/hieroglyphs"
import { comma, type Locale } from "@/core/locale"
import { spokenNumber } from "@/core/order"
import { addDays, dayOf, type Day } from "@/core/period"
import { formatCount, formatDay } from "@/lib/format"
import { getLocale } from "@/lib/get-locale"
import { cn } from "@/lib/utils"

import { PageHead } from "../../components/page-head"
import { StepBadge } from "../../components/step-badge"
import { newOrderText } from "../../orders/text"
import { dashboardText } from "../../text"
import { getWork } from "../queries"
import { workText } from "../text"

type Line = Awaited<ReturnType<typeof getWork>>["lines"][number]

const groupNames = ["late", "week", "later", "noDay"] as const

function groupOf({ dueOn }: Line, today: Day): (typeof groupNames)[number] {
  if (dueOn === null) return "noDay"
  if (dueOn < today) return "late"
  return dueOn <= addDays(today, 7) ? "week" : "later"
}

const titleOf = ({ titleEn, titleAr }: Line, locale: Locale) => (locale === "ar" ? titleAr : titleEn)

const sizeOf = ({ widthCm, heightCm }: Line, locale: Locale) =>
  widthCm && heightCm ? newOrderText[locale].sizeName(widthCm, heightCm) : null

/** What the workshop has to make. It has no names, phones, addresses or prices of customers. */
export async function Work() {
  const locale = await getLocale()
  const text = workText[locale]
  const words = dashboardText[locale]
  const { lines, canOpenOrders } = await getWork()
  const today = dayOf(new Date())
  const pieces = lines.reduce((sum, { quantity }) => sum + quantity, 0)
  const orders = new Set(lines.map(({ number }) => number)).size
  if (lines.length === 0) {
    return (
      <>
        <PageHead title={text.title} />
        <Panel className="max-w-2xl sm:p-8">{text.nothing}</Panel>
      </>
    )
  }
  return (
    <>
      <PageHead title={text.title} text={text.summary(words.pieceCount(pieces), words.orderCount(orders))} />
      <div className="grid items-start gap-x-6 gap-y-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-8">
          {groupNames.map((group) => {
            const shown = lines.filter((line) => groupOf(line, today) === group)
            if (shown.length === 0) return null
            return (
              <section key={group} aria-labelledby={`work-${group}`}>
                <h2 id={`work-${group}`} className={cn("mb-3", group === "late" && "text-alert")}>
                  {text.groups[group]}
                </h2>
                <ul className="grid gap-4 md:grid-cols-2">
                  {shown.map((line) => (
                    <Task key={line.id} line={line} locale={locale} canOpenOrder={canOpenOrders} />
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
        <Together lines={lines} locale={locale} />
      </div>
    </>
  )
}

interface TaskProps {
  line: Line
  locale: Locale
  canOpenOrder: boolean
}

/** One kind of piece for one order, with everything that the artist needs to start. */
function Task({ line, locale, canOpenOrder }: TaskProps) {
  const text = workText[locale]
  const { number, step, dueOn, placedAt, papyrus, cartoucheName, quantity, fromStock, photo } = line
  const title = titleOf(line, locale)
  const details = [sizeOf(line, locale), papyrus && newOrderText[locale].papyrusNames[papyrus]].filter(
    (part) => part !== null,
  )
  const signs = cartoucheName ? writeName(cartoucheName).sounds.flatMap((sound) => sound.signs) : []
  return (
    <li className="flex gap-4 rounded-lg border bg-card p-4">
      <div className="flex min-w-0 grow flex-col">
        <p className="flex items-baseline gap-2.5">
          <span className="text-2xl font-semibold tabular-nums">{formatCount(quantity, locale)}×</span>
          <bdi className="min-w-0 font-medium text-pretty">{title}</bdi>
        </p>
        {details.length > 0 && <p className="mt-1">{details.join(comma[locale])}</p>}
        {cartoucheName && (
          <p className="mt-2 text-sm">
            <span className="block text-muted-foreground">{text.nameInside}</span>
            <bdi className="text-lg font-semibold">{cartoucheName}</bdi>
          </p>
        )}
        {fromStock && <p className="mt-2 text-sm font-medium text-good">{text.fromShelf}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-3 text-sm text-muted-foreground">
          <StepBadge step={step} locale={locale} />
          <span>
            {dueOn ? text.due(formatDay(dueOn, locale)) : text.ordered(formatDay(dayOf(placedAt), locale))}
          </span>
          {canOpenOrder ? (
            <Link href={`/dashboard/orders/${number}`} className="py-1 text-link">
              {text.order(spokenNumber(number))}
            </Link>
          ) : (
            <span>{text.order(spokenNumber(number))}</span>
          )}
        </div>
      </div>
      {signs.length > 0 ? (
        <Cartouche signs={signs} className="h-36 w-auto shrink-0" />
      ) : (
        photo && (
          <Image
            src={photo}
            alt={text.photoOf(title)}
            width={96}
            height={128}
            className="h-32 w-24 shrink-0 rounded-md object-cover"
          />
        )
      )}
    </li>
  )
}

/** Colours are sprayed through stencils, so it saves time to make the same pieces together. */
function Together({ lines, locale }: { lines: readonly Line[]; locale: Locale }) {
  const text = workText[locale]
  const sums = new Map<string, { title: string; size: string | null; quantity: number }>()
  for (const line of lines.filter(({ fromStock }) => !fromStock)) {
    const title = titleOf(line, locale)
    const size = sizeOf(line, locale)
    const key = `${title} ${size}`
    sums.set(key, { title, size, quantity: (sums.get(key)?.quantity ?? 0) + line.quantity })
  }
  const shown = [...sums].toSorted(([, a], [, b]) => b.quantity - a.quantity)
  if (shown.length === 0) return null
  return (
    <Panel className="xl:sticky xl:top-8">
      <h2>{text.together}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{text.togetherText}</p>
      <ul className="mt-3 divide-y">
        {shown.map(([key, { title, size, quantity }]) => (
          <li key={key} className="flex items-baseline justify-between gap-4 py-2">
            <span className="min-w-0">
              <bdi>{title}</bdi>
              {size && <span className="block text-sm text-muted-foreground">{size}</span>}
            </span>
            <span className="shrink-0 text-lg font-semibold tabular-nums">
              {formatCount(quantity, locale)}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
