import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { getText } from "@/lib/get-locale"
import type { DashboardPage } from "@/lib/pages"

import type { Choices } from "../filters"
import { dashboardText } from "../text"

interface PagerProps {
  page: DashboardPage
  choices?: Choices
  current: number
  hasMore: boolean
}

/** To newer and older rows, with the same choices. */
export async function Pager({ page, choices = {}, current, hasMore }: PagerProps) {
  const text = await getText(dashboardText)
  if (current === 1 && !hasMore) return null
  const addressOf = (number: number) => {
    const kept = Object.entries(choices).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string" && entry[0] !== "page",
    )
    return `${page}?${new URLSearchParams([...kept, ["page", String(number)]])}` as const
  }
  return (
    <nav aria-label={text.pages} className="mt-6 flex justify-between gap-3">
      {current > 1 ? (
        <Button asChild variant="outline">
          <Link href={addressOf(current - 1)}>{text.newer}</Link>
        </Button>
      ) : (
        <span />
      )}
      {hasMore && (
        <Button asChild variant="outline">
          <Link href={addressOf(current + 1)}>{text.older}</Link>
        </Button>
      )}
    </nav>
  )
}
