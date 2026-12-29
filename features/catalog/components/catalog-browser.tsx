"use client"

import { SlidersHorizontal } from "lucide-react"
import { useRouter } from "next/navigation"
import { useOptimistic, useRef, useTransition, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { filterNames, noFilter, sortOrders, type SortOrder } from "@/core/product-filter"
import { addressIn } from "@/lib/pages"
import { useHydrated } from "@/lib/use-hydrated"
import { useLocale } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

import { shopAddress, type ShopChoice } from "../shop-address"
import type { FilterGroup } from "../shop-view"
import { catalogText, pieceText } from "../text"
import { FilterGroups } from "./filter-groups"
import { LiveSearch } from "./live-search"

interface CatalogBrowserProps {
  choice: ShopChoice
  groups: readonly FilterGroup[]
  count: number
  /** Says more about the pieces than their number does. */
  note?: string
  /** The pieces that fit the choice. */
  children: ReactNode
}

/** Every choice becomes a new page address. The server then sends the pieces that fit. */
export function CatalogBrowser({ choice, groups, count, note, children }: CatalogBrowserProps) {
  const router = useRouter()
  const locale = useLocale()
  const text = catalogText[locale]
  const isReady = useHydrated()
  const [isPending, startTransition] = useTransition()
  // Shows a tick at once, while the pieces are still on their way.
  const [shown, setShown] = useOptimistic(choice)
  const chosen = filterNames.reduce((total, name) => total + shown.filter[name].length, 0)

  function apply(next: ShopChoice, goTo = router.push) {
    startTransition(() => {
      setShown(next)
      goTo(addressIn(locale, shopAddress(next)), { scroll: false })
    })
  }

  const lastSearch = useRef<string>(undefined)
  function searchFor(words: string) {
    const next = { ...shown, words }
    // A search takes the place of the one before, so one step back leaves it, however many letters it had.
    apply(next, shopAddress(choice) === lastSearch.current ? router.replace : router.push)
    lastSearch.current = shopAddress(next)
  }

  const filters = (
    <FilterGroups groups={groups} filter={shown.filter} onChange={(filter) => apply({ ...shown, filter })} />
  )

  return (
    <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[15rem_1fr] lg:gap-y-10">
      <LiveSearch words={shown.words} onSearch={searchFor} className="max-w-2xl lg:col-span-2" />
      <aside aria-label={text.filters} inert={!isReady} className="max-lg:hidden">
        {filters}
      </aside>
      <div>
        <div inert={!isReady} className="mb-6 flex flex-wrap items-center gap-3 lg:gap-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button type="button" variant="outline" className="flex-1 lg:hidden">
                <SlidersHorizontal />
                {chosen > 0 ? `${text.filters} (${chosen})` : text.filters}
              </Button>
            </SheetTrigger>
            <SheetContent title={text.filters}>
              {filters}
              <div className="sticky -bottom-6 -mx-6 mt-auto -mb-6 border-t bg-background p-4">
                <SheetClose asChild>
                  <Button type="button" className="w-full">
                    {text.show(count)}
                  </Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
          <label className="flex flex-1 items-center gap-2 text-sm lg:order-last lg:flex-none">
            <span className="shrink-0 max-lg:sr-only">{text.sortBy}</span>
            <select
              value={shown.sort}
              onChange={(event) => apply({ ...shown, sort: event.target.value as SortOrder })}
              className="h-11 w-full rounded-md border bg-card px-3"
            >
              {sortOrders.map((order) => (
                <option key={order} value={order}>
                  {text.sort[order]}
                </option>
              ))}
            </select>
          </label>
          <div className="flex basis-full items-start justify-between gap-4 lg:flex-1">
            <p role="status" className="py-2.5 text-muted-foreground">
              {pieceText[locale].pieces(count)}
              {note ? <span className="block">{note}</span> : null}
            </p>
            {count > 0 && (chosen > 0 || shown.words) ? (
              <button
                type="button"
                className="shrink-0 cursor-pointer py-3 text-sm font-medium text-link"
                onClick={() => apply({ ...shown, words: "", filter: noFilter })}
              >
                {shown.words ? text.showAll : text.clearFilters}
              </button>
            ) : null}
          </div>
        </div>
        <div aria-busy={isPending} className={cn("transition-opacity", isPending && "opacity-50")}>
          {children}
        </div>
      </div>
    </div>
  )
}
