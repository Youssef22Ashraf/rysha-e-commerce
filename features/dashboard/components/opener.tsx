"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"

import { ButtonWords } from "./button-words"

interface OpenerProps {
  label: string
  /** For screen readers, when the same button stands in every row of a list: whose button it is. */
  about?: string
  variant?: "primary" | "outline" | "ghost"
  size?: "sm" | "md"
  /** What opens in place of the button. `close` brings the button back. */
  children: (close: () => void) => ReactNode
}

/** A button that makes room for a small form, so nobody leaves the page for it. */
export function Opener({ label, about, variant = "outline", size, children }: OpenerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(false)

  // What had the focus is gone, so people with a keyboard would have to start at the top of the page again.
  useEffect(() => {
    if (isOpen && !panel.current?.contains(document.activeElement)) panel.current?.focus()
    if (!isOpen && wasOpen.current && document.activeElement === document.body) button.current?.focus()
    wasOpen.current = isOpen
  }, [isOpen])

  if (isOpen) {
    return (
      <div ref={panel} tabIndex={-1} className="order-last w-full outline-none">
        {children(() => setIsOpen(false))}
      </div>
    )
  }
  return (
    <Button ref={button} type="button" variant={variant} size={size} onClick={() => setIsOpen(true)}>
      <ButtonWords label={label} about={about} />
    </Button>
  )
}
