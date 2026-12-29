import { Minus, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { MAX_QUANTITY } from "@/core/cart"

interface QuantityStepperProps {
  /** Says what is being counted, for screen readers. */
  label: string
  value: number
  onChange: (value: number) => void
}

export function QuantityStepper({ label, value, onChange }: QuantityStepperProps) {
  return (
    <div role="group" aria-label={label} className="flex items-center">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="One less"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus />
      </Button>
      <output className="w-12 text-center tabular-nums">{value}</output>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="One more"
        disabled={value >= MAX_QUANTITY}
        onClick={() => onChange(value + 1)}
      >
        <Plus />
      </Button>
    </div>
  )
}
