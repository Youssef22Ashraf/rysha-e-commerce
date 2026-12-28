"use client"

import { SlidersHorizontal } from "lucide-react"
import { useRouter } from "next/navigation"
import { useOptimistic, useTransition, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { pieceCount } from "@/core/product"
import { filterNames, noFilter, sortOrders, type SortOrder } from "@/core/product-filter"
import { useHydrated } from "@/lib/use-hydrated"
import { cn } from "@/lib/utils"

import { shopAddress, type ShopChoice } from "../shop-address"
import type { FilterGroup } from "../shop-view"
import { FilterGroups } from "./filter-groups"

const sortLabel: Record<SortOrder, string> = {
  featured: "Featured",
  "price-low": "Price, low to high",
  "price-high": "Price, high to low",
}

interface CatalogBrowserProps {
  choice: ShopChoice
  groups: readonly FilterGroup[]
  count: number
  /** The pieces that fit the choice. */
  children: ReactNode
}

/** Every choice becomes a new page address. The server then sends the pieces that fit. */
export function CatalogBrowser({ choice, groups, count, children }: CatalogBrowserProps) {
  const router = useRouter()
  const isReady = useHydrated()
  const [isPending, startTransition] = useTransition()
  // Shows a tick at once, while the pieces are still on their way.
  const [shown, setShown] = useOptimistic(choice)
  const chosen = filterNames.reduce((total, name) => total + shown.filter[name].length, 0)

  function apply(next: ShopChoice) {
    startTransition(() => {
      setShown(next)
      router.push(shopAddress(next), { scroll: false })
    })
  }

  const filters = (
    <FilterGroups groups={groups} filter={shown.filter} onChange={(filter) => apply({ ...shown, filter })} />
  )

  return (
    <div className="grid gap-10 lg:grid-cols-[15rem_1fr]">
      <aside aria-label="Filters" inert={!isReady} className="max-lg:hidden">
        {filters}
      </aside>
      <div>
        <div inert={!isReady} className="mb-6 flex flex-wrap items-center gap-3 lg:gap-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button type="button" variant="outline" className="flex-1 lg:hidden">
                <SlidersHorizontal />
                {chosen > 0 ? `Filters (${chosen})` : "Filters"}
              </Button>
            </SheetTrigger>
            <SheetContent title="Filters">
              {filters}
              <div className="sticky bottom-0 -mx-6 mt-auto -mb-6 border-t bg-background p-4">
                <SheetClose asChild>
                  <Button type="button" className="w-full">
                    Show {pieceCount(count)}
                  </Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
          <label className="flex flex-1 items-center gap-2 text-sm lg:order-last lg:flex-none">
            <span className="shrink-0 max-lg:sr-only">Sort by</span>
            <select
              value={shown.sort}
              onChange={(event) => apply({ ...shown, sort: event.target.value as SortOrder })}
              className="h-11 w-full rounded-md border bg-card px-3"
            >
              {sortOrders.map((order) => (
                <option key={order} value={order}>
                  {sortLabel[order]}
                </option>
              ))}
            </select>
          </label>
          <div className="flex min-h-11 basis-full items-center justify-between lg:flex-1 lg:basis-auto">
            <p role="status" className="text-muted-foreground">
              {pieceCount(count)}
            </p>
            {chosen > 0 ? (
              <Button
                type="button"
                variant="ghost"
                className="px-0 underline underline-offset-4 hover:bg-transparent hover:text-primary"
                onClick={() => apply({ ...shown, filter: noFilter })}
              >
                Clear filters
              </Button>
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
