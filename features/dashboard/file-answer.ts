import type { Locale } from "@/core/locale"
import { dayOf } from "@/core/period"
import { addressIn } from "@/lib/pages"
import { toSpreadsheet, type Cell } from "@/lib/spreadsheet"

interface FileAnswer {
  /** In the name of the file. */
  readonly name: "orders" | "money"
  readonly title: string
  readonly locale: Locale
  readonly head: readonly string[]
  readonly rows: readonly (readonly Cell[])[]
}

/** A table that the browser saves as a file. Nobody in between may keep a copy, because names stand in it. */
export const fileAnswer = ({ name, title, locale, head, rows }: FileAnswer): Response =>
  new Response(toSpreadsheet({ name: title, isRightToLeft: locale === "ar", head, rows }), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="rysha-${name}-${dayOf(new Date())}.xlsx"`,
      "Cache-Control": "no-store",
    },
  })

/** Somebody who may not have the file goes to the first page, which asks for a sign-in. */
export const noFile = (locale: Locale): Response =>
  new Response(null, { status: 307, headers: { Location: addressIn(locale, "/dashboard") } })
