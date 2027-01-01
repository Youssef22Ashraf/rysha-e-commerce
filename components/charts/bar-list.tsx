import type { PageAddress } from "@/lib/pages"

import { Link } from "../link"

export interface Bar {
  readonly key: string
  readonly name: string
  readonly amount: number
  /** The amount as people read it. */
  readonly text: string
  /** More about it, such as the number of orders. */
  readonly more?: string
  /** Where the orders behind this bar are. */
  readonly href?: PageAddress
  /** Only when the same thing has a colour in another chart. */
  readonly colour?: string
}

/**
 * Compares things by length, the largest first. Each row has its name and its number in words, so nothing depends on
 * the colour, and a click shows what is behind it.
 */
export function BarList({ bars }: { bars: readonly Bar[] }) {
  const largest = Math.max(1, ...bars.map(({ amount }) => amount))
  return (
    <ul className="-mx-2">
      {bars.map(({ key, name, amount, text, more, href, colour = "var(--color-chart-main)" }) => {
        const row = (
          <>
            <span className="flex items-baseline justify-between gap-4">
              <span className="min-w-0 text-pretty">{name}</span>
              <span className="shrink-0 font-medium tabular-nums">{text}</span>
            </span>
            <span className="mt-1.5 flex items-center gap-3">
              <span className="h-2.5 grow">
                <span
                  className="block h-full min-w-0.5 rounded-e-[4px]"
                  style={{ width: `${(Math.max(0, amount) / largest) * 100}%`, backgroundColor: colour }}
                />
              </span>
              {more && (
                <span className="min-w-20 shrink-0 text-end text-sm text-muted-foreground">{more}</span>
              )}
            </span>
          </>
        )
        return (
          <li key={key}>
            {href ? (
              <Link href={href} className="block rounded-md px-2 py-2 hover:bg-accent">
                {row}
              </Link>
            ) : (
              <span className="block px-2 py-2">{row}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
