import { formatMoney } from "@/core/money"
import type { CartPrice } from "@/core/pricing"
import { papyrusLabel, sizeLabel } from "@/core/product"

/** The order as plain text, ready to paste into a chat. */
export function orderMessage({ lines, subtotal, delivery, total }: CartPrice): string {
  const pieces = lines.map(
    ({ line, product, size, total }, index) =>
      `${index + 1}. ${product.name}\n` +
      `   ${sizeLabel(size)}, ${papyrusLabel[line.papyrus].toLowerCase()} papyrus\n` +
      (line.cartoucheName ? `   Name in the cartouche: ${line.cartoucheName}\n` : "") +
      `   Quantity ${line.quantity}: ${formatMoney(total)}`,
  )

  return [
    "Hello Rysha, I would like to order:",
    ...pieces,
    `Subtotal: ${formatMoney(subtotal)}\nDelivery: ${formatMoney(delivery)}\nTotal: ${formatMoney(total)}`,
  ].join("\n\n")
}
