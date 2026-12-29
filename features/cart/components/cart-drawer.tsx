"use client"

import { useRouter } from "next/navigation"
import { useRef, useState, type ReactNode } from "react"

import { Sheet, SheetContent } from "@/components/ui/sheet"
import { pageOf } from "@/lib/pages"
import { useText } from "@/lib/use-locale"

import { cartText } from "../text"

/** The cart, over the page the visitor is on. It has its own address, so the Back button closes it too. */
export function CartDrawer({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { title } = useText(cartText)
  const [isOpen, setIsOpen] = useState(true)
  const openerRef = useRef<Element>(null)

  function rememberOpener() {
    openerRef.current = document.activeElement
  }

  /** Runs after the drawer has slid away, and also when the visitor leaves in another way. */
  function handleClosed(event: Event) {
    event.preventDefault()
    if (openerRef.current instanceof HTMLElement) openerRef.current.focus({ preventScroll: true })
    if (!isOpen && pageOf(window.location.pathname) === "/cart") router.back()
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent title={title} side="end" onOpenAutoFocus={rememberOpener} onCloseAutoFocus={handleClosed}>
        {children}
      </SheetContent>
    </Sheet>
  )
}
