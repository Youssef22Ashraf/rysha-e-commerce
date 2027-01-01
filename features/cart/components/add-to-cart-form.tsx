"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { Button } from "@/components/ui/button"
import { formatMoney } from "@/core/money"
import type { Papyrus, Product, ProductSize } from "@/core/product"
import { pieceText } from "@/features/catalog/text"
import { NameChoice } from "@/features/names/components/name-choice"
import { useNameInAddress } from "@/features/names/use-name-in-address"
import { addressIn } from "@/lib/pages"
import { useHydrated } from "@/lib/use-hydrated"
import { useLocale } from "@/lib/use-locale"

import { cart } from "../cart-store"
import { cartText, orderFormText } from "../text"
import { OptionGroup } from "./option-group"
import { QuantityStepper } from "./quantity-stepper"

export interface AddToCartFormProps {
  product: Pick<Product, "slug" | "name" | "sizes" | "papyrus" | "hasCartouche">
  size: ProductSize
  onSizeChange?: (sizeId: string) => void
  /** The name in the address of this page. */
  requestedName?: string
}

export function AddToCartForm({
  product,
  size,
  onSizeChange = () => {},
  requestedName = "",
}: AddToCartFormProps) {
  const router = useRouter()
  const locale = useLocale()
  const text = orderFormText[locale]
  const { quantity: quantityLabel } = cartText[locale]
  const isReady = useHydrated()
  const [papyrus, setPapyrus] = useState<Papyrus>(product.papyrus[0])
  const [cartoucheName, setCartoucheName] = useState(requestedName)
  const saveName = useNameInAddress(cartoucheName, requestedName)
  const [quantity, setQuantity] = useState(1)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    saveName()
    const added = cart.add({
      slug: product.slug,
      size: size.id,
      papyrus,
      cartoucheName: (product.hasCartouche && cartoucheName.trim()) || undefined,
      quantity,
    })
    const openCart = () => router.push(addressIn(locale, "/cart"), { scroll: false })
    if (added === quantity) return openCart()

    toast.info(text.cartIsFull, {
      description: text.askForMore,
      action: { label: text.viewCart, onClick: openCart },
    })
  }

  return (
    <form inert={!isReady} onSubmit={handleSubmit} onBlur={saveName} className="space-y-7">
      <p className="font-display text-3xl">{formatMoney(size.price, locale)}</p>
      <div>
        <OptionGroup
          legend={text.size}
          name="size"
          value={size.id}
          onChange={onSizeChange}
          className="grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]"
          options={product.sizes.map((option) => ({
            value: option.id,
            label: (
              <>
                <span className="whitespace-nowrap">{pieceText[locale].size(option)}</span>
                <span className="text-muted-foreground">{formatMoney(option.price, locale)}</span>
              </>
            ),
          }))}
        />
        <a href="#sizes" className="mt-3 inline-block py-1 text-sm font-medium text-link">
          {text.compareSizes}
        </a>
      </div>
      <OptionGroup
        legend={text.papyrus}
        name="papyrus"
        value={papyrus}
        onChange={setPapyrus}
        className="grid-cols-2"
        options={product.papyrus.map((option) => ({
          value: option,
          label: (
            <span className="flex items-center gap-3">
              {/* A piece cut out of a sheet, so its own ends do not show. */}
              <span className="relative size-10 shrink-0 overflow-clip rounded-md">
                <PapyrusSheet papyrus={option} strips={[2, 2]} className="absolute -inset-2" />
              </span>
              {text[option]}
            </span>
          ),
        }))}
      />
      {product.hasCartouche ? <NameChoice name={cartoucheName} onNameChange={setCartoucheName} /> : null}
      <div>
        <p className="mb-2 text-sm font-medium" aria-hidden="true">
          {quantityLabel}
        </p>
        <QuantityStepper label={quantityLabel} value={quantity} onChange={setQuantity} />
      </div>
      {/* A link to #order ends with this button near the bottom of the screen and the choices above it. */}
      <Button id="order" type="submit" size="lg" className="w-full scroll-mt-[min(100svh-5rem,43rem)]">
        {text.addToCart}
      </Button>
    </form>
  )
}
