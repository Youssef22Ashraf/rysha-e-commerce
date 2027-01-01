import { ArrowDown, ArrowUp, Minus } from "lucide-react"
import { Children, isValidElement, type ReactNode } from "react"

import { cn } from "@/lib/utils"

interface StatProps {
  name: string
  value: string
  /** More or less than before. Without `isGood`, the change is neither good nor bad. */
  change?: {
    readonly direction: "up" | "down" | "same"
    readonly text: string
    /** What the arrow means, for screen readers. */
    readonly word: string
    readonly isGood?: boolean
  }
  /** What it was before, or what the number is. */
  note?: ReactNode
  /** The most important number of the page. */
  isMain?: boolean
}

/** Four or six important numbers side by side, with one frame around all of them. */
export function Stats({ children }: { children: ReactNode }) {
  const stats = Children.toArray(children)
  const hasMain = stats.some((stat) => isValidElement<StatProps>(stat) && stat.props.isMain)
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border",
        // On a phone two stand side by side, and the last one fills its row when it is alone.
        hasMain
          ? "max-xl:[&>:last-child:nth-child(even)]:col-span-2"
          : "max-xl:[&>:last-child:nth-child(odd)]:col-span-2",
        stats.length === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3",
      )}
    >
      {children}
    </dl>
  )
}

const arrows = { up: ArrowUp, down: ArrowDown, same: Minus }

export function Stat({ name, value, change, note, isMain }: StatProps) {
  const Arrow = change && arrows[change.direction]
  return (
    <div className={cn("min-w-0 bg-card px-4 py-4 sm:px-5", isMain && "max-xl:col-span-2")}>
      <dt className="text-sm text-muted-foreground">{name}</dt>
      <dd className={cn("mt-1 font-semibold", isMain ? "text-3xl md:text-4xl" : "text-xl sm:text-2xl")}>
        {value}
      </dd>
      {(change ?? note) && (
        <dd className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          {change && Arrow && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-medium",
                change.isGood === true && "text-good",
                change.isGood === false && "text-alert",
              )}
            >
              <Arrow aria-hidden="true" className="size-4" />
              {change.text} <span className="sr-only">{change.word}</span>
            </span>
          )}
          {note && <span>{note}</span>}
        </dd>
      )}
    </div>
  )
}
