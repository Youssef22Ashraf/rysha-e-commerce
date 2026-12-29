"use client"

import { Link, type LinkProps } from "@/components/link"
import { usePage } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

/** A menu link that marks itself when its page is open. */
export function NavLink({ className, href, ...props }: LinkProps) {
  const isCurrent = usePage() === href
  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      className={cn(
        "py-2 decoration-ochre decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline",
        className,
      )}
      {...props}
    />
  )
}
