import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

const button = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Shaped like a cartouche: a rounded loop that ends in a straight line.
        primary:
          "rounded-full bg-primary text-primary-foreground after:absolute after:inset-y-0 after:end-0 after:w-1.25 after:bg-inherit hover:bg-primary-hover",
        outline: "rounded-md border border-foreground/40 hover:border-foreground hover:bg-accent",
        ghost: "rounded-md hover:bg-accent",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-sm",
        lg: "h-13 px-6 sm:px-8",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
)

interface ButtonProps extends ComponentProps<"button">, VariantProps<typeof button> {
  /** Style the child, usually a link, as a button. */
  asChild?: boolean
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Component = asChild ? Slot.Root : "button"
  return <Component className={cn(button({ variant, size }), className)} {...props} />
}
