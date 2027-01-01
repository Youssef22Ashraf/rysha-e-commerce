import { ChevronRight } from "lucide-react"

import { Link } from "@/components/link"
import { formatCount } from "@/lib/format"
import { getLocale } from "@/lib/get-locale"
import type { PageAddress } from "@/lib/pages"

import { ordersPage } from "../../filters"
import type { Overview } from "../queries"
import { overviewText } from "../text"

/** What needs somebody now, each with the way to it. Nothing else on the page is more important. */
export async function Waiting({ today }: { today: Overview["today"] }) {
  const locale = await getLocale()
  const text = overviewText[locale]
  const { steps, late, unpaid, giveBack, runningOut } = today
  const rows: { name: string; count: number; href: PageAddress }[] = [
    {
      name: text.newOrders,
      count: steps.find(({ step }) => step === "new")?.count ?? 0,
      href: ordersPage({ group: "new" }),
    },
    { name: text.late, count: late, href: ordersPage({ group: "late" }) },
    { name: text.giveBack, count: giveBack, href: ordersPage({ group: "to-give-back" }) },
    { name: text.unpaid, count: unpaid, href: ordersPage({ group: "delivered-unpaid" }) },
    { name: text.shelf, count: runningOut.length, href: "/dashboard/pieces?shelf=low" },
  ]
  const waiting = rows.filter(({ count }) => count > 0)
  return (
    <section aria-labelledby="waiting" className="mb-8">
      <h2 id="waiting">{text.waiting}</h2>
      {waiting.length === 0 ? (
        <p className="mt-1 text-muted-foreground">{text.nothingWaiting}</p>
      ) : (
        <ul className="mt-2 grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
          {waiting.map(({ name, count, href }) => (
            <li key={name} className="border-b">
              <Link href={href} className="group flex min-h-12 items-center gap-3 py-2 hover:bg-accent">
                <span className="min-w-8 text-center text-xl font-semibold tabular-nums">
                  {formatCount(count, locale)}
                </span>
                <span className="grow">{name}</span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-5 shrink-0 text-muted-foreground rtl:-scale-x-100"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
