import type { ReactNode } from "react"

import { formatMoney } from "@/core/money"
import type { CartPrice } from "@/core/pricing"
import { NAME_PRICE_NOTE } from "@/features/names/price-note"

interface OrderSummaryProps {
  price: CartPrice
  /** The next step, such as a button. */
  children?: ReactNode
}

export function OrderSummary({ price, children }: OrderSummaryProps) {
  return (
    <section aria-labelledby="order-summary" className="h-fit space-y-6 rounded-lg bg-card p-6">
      <h2 id="order-summary" className="text-xl">
        Order summary
      </h2>
      <dl className="space-y-3">
        <SummaryRow label="Subtotal" value={formatMoney(price.subtotal)} />
        <SummaryRow label="Delivery" value={formatMoney(price.delivery)} />
        <div className="border-t pt-3 text-lg font-medium">
          <SummaryRow label="Total" value={formatMoney(price.total)} />
        </div>
      </dl>
      {price.lines.some(({ line }) => line.cartoucheName) ? (
        <p className="text-sm text-muted-foreground">{NAME_PRICE_NOTE}</p>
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
