"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { MAX_QUANTITY } from "@/core/cart"
import { formatMoney } from "@/core/money"
import { papyrusLabel, sizeLabel, type Papyrus, type Product } from "@/core/product"
import { useHydrated } from "@/lib/use-hydrated"

import { cart } from "../cart-store"
import { OptionGroup } from "./option-group"
import { QuantityStepper } from "./quantity-stepper"

const papyrusColor: Record<Papyrus, string> = { natural: "#e5d6ad", aged: "#d4ba76" }

interface AddToCartFormProps {
  product: Pick<Product, "slug" | "name" | "sizes" | "papyrus">
}

export function AddToCartForm({ product }: AddToCartFormProps) {
  const router = useRouter()
  const isReady = useHydrated()
  const [sizeId, setSizeId] = useState(product.sizes[0].id)
  const [papyrus, setPapyrus] = useState<Papyrus>(product.papyrus[0])
  const [quantity, setQuantity] = useState(1)

  const size = product.sizes.find(({ id }) => id === sizeId) ?? product.sizes[0]

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const added = cart.add({ slug: product.slug, size: size.id, papyrus, quantity })
    const action = { label: "View cart", onClick: () => router.push("/cart") }
    if (added === quantity) {
      toast.success("Added to your cart", { description: `${product.name}, ${sizeLabel(size)}`, action })
    } else {
      toast.info(`Your cart holds up to ${MAX_QUANTITY} of the same piece`, {
        description: "Write to us if you need more.",
        action,
      })
    }
  }

  return (
    <form inert={!isReady} onSubmit={handleSubmit} className="space-y-6">
      <p className="text-2xl font-medium">{formatMoney(size.price)}</p>
      <OptionGroup
        legend="Size"
        name="size"
        value={size.id}
        onChange={setSizeId}
        className="sm:grid-cols-2"
        options={product.sizes.map((option) => ({
          value: option.id,
          label: (
            <>
              <span>{sizeLabel(option)}</span>
              <span className="text-muted-foreground">{formatMoney(option.price)}</span>
            </>
          ),
        }))}
      />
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
      <div>
        <p className="mb-2 text-sm font-medium" aria-hidden="true">
          Quantity
        </p>
        <QuantityStepper label="Quantity" value={quantity} onChange={setQuantity} />
      </div>
      <Button type="submit" size="lg" className="w-full">
        Add to cart
      </Button>
    </form>
  )
}
