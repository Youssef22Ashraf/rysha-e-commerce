import type { Locale } from "@/core/locale"
import { openAmount } from "@/core/order"
import { dayOf } from "@/core/period"
import { countryName } from "@/lib/format"
import { placeName } from "@/lib/places"

import { fileAnswer, inFile, noFile } from "../file-answer"
import type { Choices } from "../filters"
import { channelNames, stepNames } from "../text"
import { getOrdersFile } from "./queries"
import { ordersText } from "./text"

/** The same orders as in the list, one in each row. */
export async function ordersFile(choices: Choices, locale: Locale): Promise<Response> {
  const rows = await getOrdersFile(choices)
  if (!rows) return noFile(locale)
  const text = ordersText[locale].file
  return fileAnswer("orders", [
    [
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
    ...rows.map((order) => [
      order.number,
      dayOf(order.placedAt),
      order.customer,
      countryName(order.country, locale),
      order.region && placeName(order.country, order.region, locale),
      channelNames[locale][order.channel],
      stepNames[locale][order.step],
      locale === "ar" ? order.titleAr : order.titleEn,
      order.pieces,
      inFile(order.subtotal),
      inFile(order.deliveryFee),
      inFile(order.total),
      inFile(order.paid),
      inFile(openAmount(order.step, order.total, order.paid)),
      order.currency,
      order.dueOn,
    ]),
  ])
}
