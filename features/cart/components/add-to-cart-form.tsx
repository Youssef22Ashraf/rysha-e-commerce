"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { MAX_QUANTITY } from "@/core/cart"
import { formatMoney } from "@/core/money"
import { papyrusLabel, sizeLabel, type Papyrus, type Product, type ProductSize } from "@/core/product"
import { NameChoice } from "@/features/names/components/name-choice"
import { useHydrated } from "@/lib/use-hydrated"

import { cart } from "../cart-store"
import { OptionGroup } from "./option-group"
import { QuantityStepper } from "./quantity-stepper"

const papyrusColor: Record<Papyrus, string> = { natural: "#e5d6ad", aged: "#d4ba76" }

export interface AddToCartFormProps {
  product: Pick<Product, "slug" | "name" | "sizes" | "papyrus" | "hasCartouche">
  size: ProductSize
  onSizeChange?: (sizeId: string) => void
  /** A name that came with the link to this page. */
  requestedName?: string
}

export function AddToCartForm({
  product,
  size,
  onSizeChange = () => {},
  requestedName = "",
}: AddToCartFormProps) {
  const router = useRouter()
  const isReady = useHydrated()
  const [papyrus, setPapyrus] = useState<Papyrus>(product.papyrus[0])
  const [cartoucheName, setCartoucheName] = useState(requestedName)
  const [quantity, setQuantity] = useState(1)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const added = cart.add({
      slug: product.slug,
      size: size.id,
      papyrus,
      cartoucheName: (product.hasCartouche && cartoucheName.trim()) || undefined,
      quantity,
    })
    const openCart = () => router.push("/cart", { scroll: false })
    if (added === quantity) return openCart()

    toast.info(`Your cart holds up to ${MAX_QUANTITY} of the same piece`, {
      description: "Write to us if you need more.",
      action: { label: "View cart", onClick: openCart },
    })
  }

  return (
    <form inert={!isReady} onSubmit={handleSubmit} className="space-y-7">
      <p className="font-display text-3xl">{formatMoney(size.price)}</p>
      <div>
        <OptionGroup
          legend="Size"
          name="size"
          value={size.id}
          onChange={onSizeChange}
          className="grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]"
          options={product.sizes.map((option) => ({
            value: option.id,
            label: (
              <>
                <span className="whitespace-nowrap">{sizeLabel(option)}</span>
                <span className="text-muted-foreground">{formatMoney(option.price)}</span>
              </>
            ),
          }))}
        />
        <a href="#sizes" className="mt-3 inline-block py-1 text-sm font-medium text-link">
          Compare the sizes on a wall
        </a>
      </div>
      <OptionGroup
        legend="Papyrus"
        name="papyrus"
        value={papyrus}
        onChange={setPapyrus}
        className="grid-cols-2"
        options={product.papyrus.map((option) => ({
          value: option,
          label: (
            <span className="flex items-center gap-3">
              <span
                className="size-6 rounded-full border"
                style={{ backgroundColor: papyrusColor[option] }}
              />
              {papyrusLabel[option]}
            </span>
          ),
        }))}
      />
      {product.hasCartouche ? <NameChoice name={cartoucheName} onNameChange={setCartoucheName} /> : null}
      <div>
        <p className="mb-2 text-sm font-medium" aria-hidden="true">
          Quantity
        </p>
        <QuantityStepper label="Quantity" value={quantity} onChange={setQuantity} />
      </div>
      {/* A link to #order ends with this button near the bottom of the screen and the choices above it. */}
      <Button id="order" type="submit" size="lg" className="w-full scroll-mt-[min(100svh-5rem,43rem)]">
        Add to cart
      </Button>
    </form>
  )
}
