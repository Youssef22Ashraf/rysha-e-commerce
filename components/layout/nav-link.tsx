"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

/** A menu link that marks itself when its page is open. */
export function NavLink({ className, href, ...props }: ComponentProps<typeof Link>) {
  const isCurrent = usePathname() === href
  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      className={cn(
        "underline-offset-8 transition-colors hover:text-primary aria-[current=page]:text-primary aria-[current=page]:underline",
        className,
      )}
      {...props}
    />
  )
}
