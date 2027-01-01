import { ArrowDown, ArrowUp, Minus } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

interface StatProps {
  name: string
  value: string
  /** More or less than before: 0.25 is a quarter more. */
  change?: { readonly part: number; readonly text: string; readonly isGood: boolean }
  /** Says what the number is, or why there is nothing to compare. */
  note?: ReactNode
  /** The most important number of the page. */
  isMain?: boolean
}

/** A few important numbers side by side, with one frame around all of them. */
export const Stats = ({ children }: { children: ReactNode }) => (
  <dl className="grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 xl:flex">
    {children}
  </dl>
)

export function Stat({ name, value, change, note, isMain }: StatProps) {
  const Arrow = !change || change.part === 0 ? Minus : change.part > 0 ? ArrowUp : ArrowDown
  return (
    <div
      className={cn(
        "min-w-0 grow basis-0 bg-card px-4 py-4 sm:px-5",
        isMain && "sm:col-span-2 xl:grow-[1.5]",
      )}
    >
      <dt className="text-sm text-muted-foreground">{name}</dt>
      <dd className={cn("mt-1 font-semibold", isMain ? "text-3xl md:text-4xl" : "text-2xl")}>{value}</dd>
      {(change ?? note) && (
        <dd className="mt-1.5 text-sm text-muted-foreground">
          {change && (
            <span
              className={cn(
                "me-1.5 inline-flex items-center gap-0.5 font-medium",
                change.part === 0 ? "" : change.isGood ? "text-good" : "text-alert",
              )}
            >
              <Arrow aria-hidden="true" className="size-4" />
              {change.text}
            </span>
          )}
          {note}
        </dd>
      )}
    </div>
  )
}
