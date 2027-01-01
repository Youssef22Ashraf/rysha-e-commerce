import type { OrderStep } from "@/core/order"
import { cn } from "@/lib/utils"

import { stepNames } from "../text"
import type { Locale } from "@/core/locale"

/** Where an order is. Only new and lost orders stand out, because these need somebody to think. */
export const StepBadge = ({ step, locale }: { step: OrderStep; locale: Locale }) => (
  <span
    className={cn(
      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-medium whitespace-nowrap",
      step === "new" && "border-transparent bg-primary text-primary-foreground",
      step === "delivered" && "border-good text-good",
      (step === "cancelled" || step === "returned") && "border-alert text-alert",
    )}
  >
    {stepNames[locale][step]}
  </span>
)
