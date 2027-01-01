import { Panel } from "@/components/charts/chart-panel"
import { Link } from "@/components/link"
import type { OpenStep } from "@/core/order"
import { formatCount } from "@/lib/format"
import { getLocale } from "@/lib/get-locale"
import { cn } from "@/lib/utils"

import { ordersPage } from "../../filters"
import { stepNames } from "../../text"
import { overviewText } from "../text"

/** The way of an order from top to bottom, with the number of orders at each step. */
export async function OrdersNow({ steps }: { steps: readonly { step: OpenStep; count: number }[] }) {
  const locale = await getLocale()
  const text = overviewText[locale]
  return (
    <Panel>
      <h2>{text.ordersNow}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{text.ordersNowText}</p>
      <ol className="mt-4">
        {steps.map(({ step, count }, index) => (
          <li key={step} className="relative">
            {/* A line joins the steps, because an order goes through all of them. */}
            {index > 0 && (
              <span aria-hidden="true" className="absolute start-5 -top-2 h-4 border-s-2 border-ochre" />
            )}
            <Link
              href={ordersPage({ group: step })}
              className="-mx-2 flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-accent"
            >
              <span
                className={cn(
                  "relative flex h-9 min-w-11 items-center justify-center rounded-full border-2 border-ochre bg-card px-2 text-lg font-semibold tabular-nums after:absolute after:inset-y-0 after:end-0 after:w-1 after:bg-ochre",
                  count === 0 && "font-normal text-muted-foreground",
                )}
              >
                {formatCount(count, locale)}
              </span>
              {stepNames[locale][step]}
            </Link>
          </li>
        ))}
      </ol>
    </Panel>
  )
}
