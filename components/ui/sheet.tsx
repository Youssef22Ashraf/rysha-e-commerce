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

export interface SheetContentProps extends ComponentProps<typeof Dialog.Content> {
  /** Shown at the top, and read out by screen readers when the sheet opens. */
  title: string
}

/** A panel that slides over the page from the start of the screen. */
export function SheetContent({ title, className, children, ...props }: SheetContentProps) {
  return (
    <Dialog.Portal>
      <SheetOverlay />
      <Dialog.Content
        aria-describedby={undefined}
        className={cn(
          "fixed inset-y-0 z-50 flex w-[88%] flex-col gap-6 overflow-y-auto bg-background p-6 text-foreground outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=open]:duration-300 motion-reduce:animate-none!",
          "start-0 max-w-sm data-[state=closed]:slide-out-to-start data-[state=open]:slide-in-from-start",
          className,
        )}
        {...props}
      >
        <SheetHeader title={title} />
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  )
}

/** Darkens the page behind a sheet. The portal around it passes a `ref`, to wait until it has faded. */
export function SheetOverlay(props: ComponentProps<typeof Dialog.Overlay>) {
  return (
    <Dialog.Overlay
      {...props}
      className="fixed inset-0 z-50 bg-ink/60 duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=open]:animate-in data-[state=open]:fade-in motion-reduce:animate-none!"
    />
  )
}

export function SheetHeader({ title }: { title: string }) {
  const { close } = useText(sharedText)
  return (
    <div className="flex items-center justify-between">
      <Dialog.Title className="text-2xl">{title}</Dialog.Title>
      <Dialog.Close asChild>
        <Button variant="ghost" size="icon" aria-label={close} className="-me-2">
          <X />
        </Button>
      </Dialog.Close>
    </div>
  )
}
