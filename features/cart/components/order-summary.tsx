import type { ReactNode } from "react"

import { formatMoney } from "@/core/money"
import type { CartPrice } from "@/core/pricing"
import { nameText } from "@/features/names/text"
import { useLocale } from "@/lib/use-locale"

import { cartText } from "../text"

interface OrderSummaryProps {
  price: CartPrice
  /** The next step, such as a button. */
  children?: ReactNode
}

export function OrderSummary({ price, children }: OrderSummaryProps) {
  const locale = useLocale()
  const text = cartText[locale]
  return (
    <section aria-labelledby="order-summary" className="h-fit space-y-6 rounded-lg bg-card p-6">
      <h2 id="order-summary" className="text-xl">
        {text.summary}
      </h2>
      <dl className="space-y-3">
        <SummaryRow label={text.subtotal} value={formatMoney(price.subtotal, locale)} />
        <SummaryRow label={text.delivery} value={formatMoney(price.delivery, locale)} />
        <div className="border-t pt-3 text-lg font-medium">
          <SummaryRow label={text.total} value={formatMoney(price.total, locale)} />
        </div>
      </dl>
      {price.lines.some(({ line }) => line.cartoucheName) ? (
        <p className="text-sm text-muted-foreground">{nameText[locale].priceNote}</p>
      ) : null}
      {children}
    </section>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
}
