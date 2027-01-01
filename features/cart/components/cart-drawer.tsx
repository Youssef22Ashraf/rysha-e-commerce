"use client"

import { useRouter } from "next/navigation"
import { useRef, useState, type ReactNode } from "react"

import { PapyrusDrawer } from "@/components/papyrus/papyrus-drawer"
import { Sheet } from "@/components/ui/sheet"
import { pageOf } from "@/lib/pages"
import { usePage, useText } from "@/lib/use-locale"

import { cartText } from "../text"

/**
 * The cart, over the page the visitor is on. It has its own address, so the Back button closes it too. Next.js keeps it
 * in its place on every later page, so it only shows while the address is the one of the cart.
 */
export function CartDrawer({ children }: { children: ReactNode }) {
  return usePage() === "/cart" ? <OpenCart>{children}</OpenCart> : null
}

function OpenCart({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { title } = useText(cartText)
  const [isOpen, setIsOpen] = useState(true)
  const openerRef = useRef<Element>(null)

  function rememberOpener() {
    openerRef.current = document.activeElement
  }

  /** Runs after the drawer has rolled up, and also when the visitor leaves in another way. */
  function handleClosed(event: Event) {
    event.preventDefault()
    if (openerRef.current instanceof HTMLElement) openerRef.current.focus({ preventScroll: true })
    if (!isOpen && pageOf(window.location.pathname) === "/cart") router.back()
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <PapyrusDrawer title={title} onOpenAutoFocus={rememberOpener} onCloseAutoFocus={handleClosed}>
        {children}
      </PapyrusDrawer>
      {/* The address is still the one of the cart while it rolls up. A tap on the page could not open it again. */}
      {isOpen ? null : <div className="fixed inset-0 z-50" />}
    </Sheet>
  )
}
