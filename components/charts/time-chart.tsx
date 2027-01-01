"use client"

import { useState, type KeyboardEvent, type PointerEvent } from "react"

import { cn } from "@/lib/utils"

export interface Series {
  readonly key: string
  readonly name: string
  readonly colour: string
  readonly amounts: readonly number[]
  /** The amounts as people read them. */
  readonly texts: readonly string[]
}

export interface TimeChartProps {
  readonly title: string
  /**
   * `line`: the first series is the line, and a second one is the time before, in grey.
   * `stack`: the parts of a whole stand on top of each other. `group`: two things stand side by side.
   */
  readonly kind: "line" | "stack" | "group"
  readonly series: readonly Series[]
  /** What stands under each part, and the same in full for the box. */
  readonly labels: readonly string[]
  readonly fullLabels: readonly string[]
  /** The time before has its own days. */
  readonly fullLabelsBefore?: readonly string[]
  readonly ticks: readonly { readonly value: number; readonly text: string }[]
  /** In the box over stacked parts. */
  readonly totals?: { readonly name: string; readonly texts: readonly string[] }
  /** Show every label, every second, every third and so on. */
  readonly labelEvery: { readonly phone: number; readonly wide: number }
}

/**
 * Something over time. The newest day is on the right in both languages, as on every stock market page in Arabic.
 * Mouse, finger and the arrow keys all show the numbers of one day.
 */
export function TimeChart(props: TimeChartProps) {
  const { title, kind, series, labels, ticks, labelEvery } = props
  const [chosen, setChosen] = useState<number>()
  const count = labels.length
  const top = ticks.at(-1)?.value ?? 1

  const choose = ({ currentTarget, clientX }: PointerEvent<HTMLElement>) => {
    const { left, width } = currentTarget.getBoundingClientRect()
    setChosen(Math.min(count - 1, Math.max(0, Math.floor(((clientX - left) / width) * count))))
  }
  const step = (event: KeyboardEvent) => {
    const from = chosen ?? count
    const next = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: count - 1 }[event.key]
    if (event.key === "Escape") setChosen(undefined)
    if (next === undefined) return
    event.preventDefault()
    setChosen(Math.min(count - 1, Math.max(0, next)))
  }

  return (
    <div dir="ltr" className="grid grid-cols-[auto_1fr] gap-x-2 pt-2 text-xs text-muted-foreground">
      <div aria-hidden="true" className="relative h-56 md:h-64">
        {ticks.map(({ value, text }) => (
          <span
            key={value}
            className="absolute end-0 translate-y-1/2 whitespace-nowrap tabular-nums"
            style={{ bottom: `${(value / top) * 100}%` }}
          >
            <bdi>{text}</bdi>
          </span>
        ))}
        {/* Gives the column the width of its longest label. */}
        {ticks.map(({ value, text }) => (
          <span key={value} className="invisible block h-0 whitespace-nowrap tabular-nums">
            {text}
          </span>
        ))}
      </div>
      <div
        role="group"
        aria-label={title}
        tabIndex={0}
        onPointerMove={choose}
        onPointerDown={choose}
        onPointerLeave={({ pointerType }) => pointerType === "mouse" && setChosen(undefined)}
        onBlur={() => setChosen(undefined)}
        onKeyDown={step}
        className="relative h-56 touch-pan-y md:h-64"
      >
        {ticks.map(({ value }) => (
          <span
            key={value}
            className={cn(
              "absolute inset-x-0 border-t",
              value === 0 ? "border-muted-foreground/60" : "border-chart-grid",
            )}
            style={{ bottom: `${(value / top) * 100}%` }}
          />
        ))}
        {kind === "line" ? (
          <Lines series={series} top={top} chosen={chosen} />
        ) : (
          <Columns kind={kind} series={series} top={top} chosen={chosen} />
        )}
        {chosen !== undefined && <Box {...props} chosen={chosen} />}
      </div>
      <div aria-hidden="true" className="relative col-start-2 mt-2 h-5">
        {labels.map((label, index) => {
          const onPhone = index % labelEvery.phone === 0
          const onWide = index % labelEvery.wide === 0
          if (!onPhone && !onWide) return null
          return (
            <span
              key={index}
              className={cn(
                "absolute -translate-x-1/2 whitespace-nowrap",
                !onPhone && "max-md:hidden",
                !onWide && "md:hidden",
              )}
              style={{ left: `${((index + 0.5) / count) * 100}%` }}
            >
              <bdi>{label}</bdi>
            </span>
          )
        })}
      </div>
    </div>
  )
}

interface MarksProps {
  readonly series: readonly Series[]
  readonly top: number
  readonly chosen: number | undefined
}

const at = (index: number, count: number) => ((index + 0.5) / count) * 100

function Lines({ series, top, chosen }: MarksProps) {
  const [main, before] = series
  if (!main) return null
  const count = main.amounts.length
  const height = (amount: number) => (Math.max(0, amount) / top) * 100
  const pathOf = (amounts: readonly number[]) =>
    amounts
      .slice(0, count)
      .map((amount, index) => `${index === 0 ? "M" : "L"}${at(index, count)} ${100 - height(amount)}`)
      .join("")
  const shown = chosen ?? count - 1
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        className="absolute inset-0 size-full overflow-visible [&_path]:[vector-effect:non-scaling-stroke]"
      >
        {before && <path d={pathOf(before.amounts)} stroke={before.colour} />}
        <path
          d={`${pathOf(main.amounts)}L${at(count - 1, count)} 100L${at(0, count)} 100Z`}
          fill={main.colour}
          fillOpacity="0.1"
        />
        <path d={pathOf(main.amounts)} stroke={main.colour} />
      </svg>
      {chosen !== undefined && (
        <span
          className="absolute inset-y-0 border-s border-muted-foreground"
          style={{ left: `${at(chosen, count)}%` }}
        />
      )}
      {series.map(({ key, colour, amounts }, index) => {
        const amount = amounts[shown]
        // The end of the line before means nothing by itself, so it gets a dot only under the pointer.
        if (amount === undefined || (index > 0 && chosen === undefined)) return null
        return (
          <span
            key={key}
            className="absolute size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-card"
            style={{ left: `${at(shown, count)}%`, bottom: `${height(amount)}%`, backgroundColor: colour }}
          />
        )
      })}
    </>
  )
}

function Columns({ kind, series, top, chosen }: MarksProps & { kind: "stack" | "group" }) {
  const count = series[0]?.amounts.length ?? 0
  return (
    <div aria-hidden="true" className="absolute inset-0 flex">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className={cn(
            "flex h-full min-w-0 flex-1 px-px sm:px-0.5",
            kind === "stack" ? "flex-col-reverse items-center gap-0.5" : "items-end justify-center gap-0.5",
            chosen === index && "bg-accent/60",
          )}
        >
          {series
            .filter(({ amounts }) => (amounts[index] ?? 0) > 0)
            .map(({ key, colour, amounts }, place, all) => (
              <span
                key={key}
                className={cn(
                  "block min-h-0.5 w-full max-w-6",
                  (kind === "group" || place === all.length - 1) && "rounded-t-[4px]",
                )}
                style={{ height: `${((amounts[index] ?? 0) / top) * 100}%`, backgroundColor: colour }}
              />
            ))}
        </div>
      ))}
    </div>
  )
}

/** All numbers of one day. Screen readers hear it as well. */
function Box({
  kind,
  series,
  fullLabels,
  fullLabelsBefore,
  totals,
  labels,
  chosen,
}: TimeChartProps & { chosen: number }) {
  const isOnRight = chosen >= labels.length / 2
  const rows = series.filter(({ amounts }) =>
    kind === "line" ? amounts[chosen] !== undefined : (amounts[chosen] ?? 0) !== 0,
  )
  return (
    <div
      role="status"
      className={cn(
        "pointer-events-none absolute top-0 z-10 w-max max-w-64 rounded-md border bg-background px-3 py-2 text-sm text-foreground shadow-md",
        isOnRight ? "-translate-x-full" : "",
      )}
      style={{ left: `calc(${at(chosen, labels.length)}% + ${isOnRight ? "-0.75rem" : "0.75rem"})` }}
    >
      <p className="text-muted-foreground">
        <bdi>{fullLabels[chosen]}</bdi>
      </p>
      <ul className="mt-1 space-y-0.5">
        {totals && rows.length !== 1 && (
          <li className="flex items-baseline gap-2">
            <bdi className="font-semibold">{totals.texts[chosen]}</bdi>
            <bdi className="text-muted-foreground">{totals.name}</bdi>
          </li>
        )}
        {/* The list reads like the column: the highest part first. */}
        {(kind === "stack" ? rows.toReversed() : rows).map(({ key, name, colour, texts }) => (
          <li key={key} className="flex items-baseline gap-2">
            <span
              className="w-3 shrink-0 self-center border-t-[3px]"
              style={{ borderColor: colour }}
              aria-hidden="true"
            />
            <bdi className="font-semibold">{texts[chosen]}</bdi>
            <bdi className="text-muted-foreground">
              {key === "before" ? (fullLabelsBefore?.[chosen] ?? name) : name}
            </bdi>
          </li>
        ))}
      </ul>
    </div>
  )
}
