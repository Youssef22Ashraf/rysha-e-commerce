import { Dialog } from "radix-ui"

import { SheetHeader, SheetOverlay, type SheetContentProps } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

import { PapyrusSheet } from "./papyrus-sheet"
import { UnrollingSheet } from "./unrolling-sheet"

/** A papyrus that unrolls over the page from the end of the screen. Use it inside a `Sheet`. */
export function PapyrusDrawer({ title, className, children, ...props }: SheetContentProps) {
  return (
    <Dialog.Portal>
      <SheetOverlay />
      <Dialog.Content asChild aria-describedby={undefined} {...props}>
        <UnrollingSheet
          to="start"
          className={cn("fixed inset-y-0 end-0 z-50 w-[94%] max-w-lg outline-none", className)}
        >
          <PapyrusSheet
            strips={[5, 12]}
            seed={4}
            className="flex min-h-full flex-col gap-6 overflow-clip py-6 ps-9 pe-4 sm:ps-12 sm:pe-6"
          >
            <SheetHeader title={title} />
            {children}
          </PapyrusSheet>
        </UnrollingSheet>
      </Dialog.Content>
    </Dialog.Portal>
  )
}
