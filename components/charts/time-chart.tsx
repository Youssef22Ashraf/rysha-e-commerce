"use client"

import { useId, useState, type KeyboardEvent, type PointerEvent } from "react"

import { sharedText } from "@/components/text"
import { useText } from "@/lib/use-locale"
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
  /** The newest part is not over yet, so the line to it is dashed. */
  readonly isLastShort?: boolean
  /** In the box over stacked parts. */
  readonly totals?: { readonly name: string; readonly texts: readonly string[] }
  /** Show every label, every second, every third and so on. */
  readonly labelEvery: { readonly phone: number; readonly wide: number }
}

/** Where an amount stands between the lowest and the highest line, in percent from the bottom. */
type Scale = (amount: number) => number

/**
 * Something over time. The newest day is on the right in both languages, as on every stock market page in Arabic.
 * Mouse, finger and the arrow keys all show the numbers of one day.
 */
export function TimeChart(props: TimeChartProps) {
  const { title, kind, series, labels, ticks, labelEvery, isLastShort } = props
  const { chartKeys } = useText(sharedText)
  const help = useId()
  const [chosen, setChosen] = useState<number>()
  const count = labels.length
  const [low, high] = [ticks[0]?.value ?? 0, ticks.at(-1)?.value ?? 1]
  const scale: Scale = (amount) => ((amount - low) / (high - low)) * 100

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
            style={{ bottom: `${scale(value)}%` }}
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
        aria-describedby={help}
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
            style={{ bottom: `${scale(value)}%` }}
          />
        ))}
        {kind === "line" && <Lines series={series} scale={scale} chosen={chosen} isLastShort={isLastShort} />}
        {kind === "stack" && <Stacks series={series} scale={scale} chosen={chosen} />}
        {kind === "group" && <Groups series={series} scale={scale} chosen={chosen} />}
        {/* It is always here, because screen readers only speak about changes in something that they know. */}
        <div role="status">{chosen !== undefined && <Box {...props} chosen={chosen} />}</div>
      </div>
      <p id={help} className="sr-only">
        {chartKeys}
      </p>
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
  readonly scale: Scale
  readonly chosen: number | undefined
}

const at = (index: number, count: number) => ((index + 0.5) / count) * 100

function Lines({ series, scale, chosen, isLastShort }: MarksProps & { isLastShort: boolean | undefined }) {
  const [main, before] = series
  if (!main) return null
  const count = main.amounts.length
  const pointsOf = (amounts: readonly number[]) =>
    amounts.slice(0, count).map((amount, index) => `${at(index, count)} ${100 - scale(amount)}`)
  const points = pointsOf(main.amounts)
  const sure = isLastShort ? points.slice(0, -1) : points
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
        {before && <path d={`M${pointsOf(before.amounts).join("L")}`} stroke={before.colour} />}
        <path
          d={`M${points.join("L")}L${at(count - 1, count)} 100L${at(0, count)} 100Z`}
          fill={main.colour}
          fillOpacity="0.1"
        />
        <path d={`M${sure.join("L")}`} stroke={main.colour} />
        {isLastShort && (
          <path d={`M${points.slice(-2).join("L")}`} stroke={main.colour} strokeDasharray="3 6" />
        )}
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
            style={{ left: `${at(shown, count)}%`, bottom: `${scale(amount)}%`, backgroundColor: colour }}
          />
        )
      })}
    </>
  )
}

/** One column for each day, with its parts on top of each other. None of them is ever below zero. */
function Stacks({ series, scale, chosen }: MarksProps) {
  return (
    <div aria-hidden="true" className="absolute inset-0 flex">
      {series[0]?.amounts.map((_, index) => (
        <div
          key={index}
          className={cn(
            "flex h-full min-w-0 flex-1 flex-col-reverse items-center gap-0.5 px-px sm:px-0.5",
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
                  place === all.length - 1 && "rounded-t-[4px]",
                )}
                style={{ height: `${scale(amounts[index] ?? 0)}%`, backgroundColor: colour }}
              />
            ))}
        </div>
      ))}
    </div>
  )
}

/** The same things side by side on every day. Each keeps its place, also when it is zero or below. */
function Groups({ series, scale, chosen }: MarksProps) {
  const zero = scale(0)
  return (
    <div aria-hidden="true" className="absolute inset-0 flex">
      {series[0]?.amounts.map((_, index) => (
        <div
          key={index}
          className={cn(
            "flex h-full min-w-0 flex-1 justify-center gap-0.5 px-px sm:px-0.5",
            chosen === index && "bg-accent/60",
          )}
        >
          {series.map(({ key, colour, amounts }) => {
            const amount = amounts[index] ?? 0
            const height = Math.abs(scale(amount) - zero)
            return (
              <span key={key} className="relative h-full w-full max-w-6">
                {amount !== 0 && (
                  <span
                    className={cn(
                      "absolute inset-x-0 min-h-0.5",
                      amount > 0 ? "rounded-t-[4px]" : "rounded-b-[4px]",
                    )}
                    style={{
                      [amount > 0 ? "bottom" : "top"]: `${amount > 0 ? zero : 100 - zero}%`,
                      height: `${height}%`,
                      backgroundColor: colour,
                    }}
                  />
                )}
              </span>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/** All numbers of one day. On a phone it is as wide as the chart, because half of it is too narrow for the names. */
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
      className={cn(
        "pointer-events-none absolute top-0 z-10 rounded-md border bg-background px-3 py-2 text-sm text-foreground shadow-md max-md:right-0 max-md:left-0! md:w-max md:max-w-64",
        isOnRight && "md:-translate-x-full",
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
