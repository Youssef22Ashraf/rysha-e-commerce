import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { UnrollingSheet } from "@/components/papyrus/unrolling-sheet"
import { lineKey } from "@/core/cart"
import { comma } from "@/core/locale"
import { formatMoney } from "@/core/money"
import type { CartPrice } from "@/core/pricing"
import { OrderTotals } from "@/features/cart/components/order-summary"
import { cartText } from "@/features/cart/text"
import { pieceText } from "@/features/catalog/text"
import { useLocale } from "@/lib/use-locale"

import { checkoutText } from "../text"

/** The whole order, on a papyrus that unrolls when the page opens. */
export function OrderSheet({ price }: { price: CartPrice }) {
  const locale = useLocale()
  const text = cartText[locale]
  const { size: sizeText, papyrus } = pieceText[locale]
  return (
    <UnrollingSheet to="down">
      <PapyrusSheet strips={[8, 7]} seed={5}>
        <section aria-labelledby="your-order" className="space-y-6 px-6 pt-8 pb-16 md:px-10 md:pt-10">
          <h2 id="your-order">{checkoutText[locale].yourOrder}</h2>
          <ul className="divide-y border-y">
            {price.lines.map(({ line, product, size, total }) => (
              <li key={lineKey(line)} className="flex justify-between gap-6 py-4">
                <div>
                  <h3 className="text-lg">{product.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {[sizeText(size), papyrus[line.papyrus]].join(comma[locale])}
                  </p>
                  {line.cartoucheName ? (
                    <p className="text-sm text-muted-foreground">
                      {text.name} <bdi className="font-medium text-foreground">{line.cartoucheName}</bdi>
                    </p>
                  ) : null}
                  <p className="text-sm text-muted-foreground">
                    {text.quantity} {line.quantity}
                  </p>
                </div>
                <p className="font-medium tabular-nums">{formatMoney(total, locale)}</p>
              </li>
            ))}
          </ul>
          <div className="ms-auto max-w-xs space-y-3">
            <OrderTotals price={price} />
          </div>
        </section>
      </PapyrusSheet>
    </UnrollingSheet>
  )
}
