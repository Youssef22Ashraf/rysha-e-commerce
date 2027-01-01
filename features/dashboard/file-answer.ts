import { toCsv } from "@/core/csv"
import type { Locale } from "@/core/locale"
import { dayOf } from "@/core/period"
import { addressIn } from "@/lib/pages"

type Rows = Parameters<typeof toCsv>[0]

/** A table that the browser saves as a file. Nobody in between may keep a copy, because names stand in it. */
export const fileAnswer = (name: string, rows: Rows): Response =>
  new Response(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rysha-${name}-${dayOf(new Date())}.csv"`,
      "Cache-Control": "no-store",
    },
  })

/** Somebody who may not have the file goes to the first page, which asks for a sign-in. */
export const noFile = (locale: Locale): Response =>
  new Response(null, { status: 307, headers: { Location: addressIn(locale, "/dashboard") } })

/** Whole piastres or cents as an amount that Excel can add up. */
export const inFile = (amount: number): number => amount / 100
