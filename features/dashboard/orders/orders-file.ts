import type { Locale } from "@/core/locale"
import { openAmount } from "@/core/order"
import { dayOf } from "@/core/period"
import { countryName } from "@/lib/format"
import { placeName } from "@/lib/places"

import { fileAnswer, noFile } from "../file-answer"
import type { Choices } from "../filters"
import { channelNames, stepNames } from "../text"
import { getOrdersFile } from "./queries"
import { ordersText } from "./text"

/** The same orders as in the list, one in each row. */
export async function ordersFile(choices: Choices, locale: Locale): Promise<Response> {
  const rows = await getOrdersFile(choices)
  if (!rows) return noFile(locale)
  const { title, file: text, andMore } = ordersText[locale]
  return fileAnswer({
    name: "orders",
    title,
    locale,
    head: [
      text.number,
      text.day,
      text.customer,
      text.country,
      text.region,
      text.channel,
      text.step,
      text.what,
      text.pieces,
      text.subtotal,
      text.delivery,
      text.total,
      text.paid,
      text.open,
      text.currency,
      text.due,
    ],
    rows: rows.map((order) => [
      order.number,
      { day: dayOf(order.placedAt) },
      order.customer,
      countryName(order.country, locale),
      order.region && placeName(order.country, order.region, locale),
      channelNames[locale][order.channel],
      stepNames[locale][order.step],
      [locale === "ar" ? order.titleAr : order.titleEn, order.lines > 1 ? andMore(order.lines - 1) : ""]
        .join(" ")
        .trim(),
      order.pieces,
      { amount: order.subtotal },
      { amount: order.deliveryFee },
      { amount: order.total },
      { amount: order.paid },
      { amount: openAmount(order.step, order.total, order.paid) },
      order.currency,
      order.dueOn && { day: order.dueOn },
    ]),
  })
}
