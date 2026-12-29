import { comma, type Locale } from "@/core/locale"
import { formatMoney, type Money } from "@/core/money"
import type { CartPrice } from "@/core/pricing"
import { pieceText } from "@/features/catalog/text"

import { messageText } from "./text"

/** The order as plain text, ready to paste into a chat. */
export function orderMessage({ lines, subtotal, delivery, total }: CartPrice, locale: Locale): string {
  const text = messageText[locale]
  const { size: sizeText, papyrus } = pieceText[locale]
  const price = (value: Money) => formatMoney(value, locale)

  const pieces = lines.map(({ line, product, size, total }, index) =>
    [
      `${index + 1}. ${product.name}`,
      [sizeText(size), papyrus[line.papyrus]].join(comma[locale]),
      ...(line.cartoucheName ? [text.name(line.cartoucheName)] : []),
      text.quantity(line.quantity, price(total)),
    ].join("\n   "),
  )

  return [
    text.greeting,
    ...pieces,
    [text.subtotal(price(subtotal)), text.delivery(price(delivery)), text.total(price(total))].join("\n"),
  ].join("\n\n")
}
