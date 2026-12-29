"use client"

import { X } from "lucide-react"
import { Dialog } from "radix-ui"
import type { ComponentProps } from "react"

import { sharedText } from "@/components/text"
import { Button } from "@/components/ui/button"
import { useText } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

export const Sheet = Dialog.Root
export const SheetTrigger = Dialog.Trigger
export const SheetClose = Dialog.Close

const sideClass = {
  start: "start-0 max-w-sm data-[state=closed]:slide-out-to-start data-[state=open]:slide-in-from-start",
  end: "end-0 max-w-lg data-[state=closed]:slide-out-to-end data-[state=open]:slide-in-from-end",
}

interface SheetContentProps extends ComponentProps<typeof Dialog.Content> {
  /** Shown at the top, and read out by screen readers when the sheet opens. */
  title: string
  side?: keyof typeof sideClass
}

/** A panel that slides over the page from one side. */
export function SheetContent({ title, side = "start", className, children, ...props }: SheetContentProps) {
  const { close } = useText(sharedText)
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/60 data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=open]:animate-in data-[state=open]:fade-in motion-reduce:animate-none!" />
      <Dialog.Content
        aria-describedby={undefined}
        className={cn(
          "fixed inset-y-0 z-50 flex w-[88%] flex-col gap-6 overflow-y-auto bg-background p-6 text-foreground outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=open]:duration-300 motion-reduce:animate-none!",
          sideClass[side],
          className,
        )}
        {...props}
      >
        <div className="flex items-center justify-between">
          <Dialog.Title className="text-2xl">{title}</Dialog.Title>
          <Dialog.Close asChild>
            <Button variant="ghost" size="icon" aria-label={close} className="-me-2">
              <X />
            </Button>
          </Dialog.Close>
        </div>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  )
}
