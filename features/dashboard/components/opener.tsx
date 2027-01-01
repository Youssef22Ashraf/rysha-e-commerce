"use client"

import { useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"

interface OpenerProps {
  label: ReactNode
  variant?: "primary" | "outline" | "ghost"
  size?: "sm" | "md"
  /** What opens in place of the button. `close` brings the button back. */
  children: (close: () => void) => ReactNode
}

/** A button that makes room for a small form, so nobody leaves the page for it. */
export function Opener({ label, variant = "outline", size, children }: OpenerProps) {
  const [isOpen, setIsOpen] = useState(false)
  if (isOpen) return <div className="order-last w-full">{children(() => setIsOpen(false))}</div>
  return (
    <Button type="button" variant={variant} size={size} onClick={() => setIsOpen(true)}>
      {label}
    </Button>
  )
}
