import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

import { MobileMenu } from "@/components/layout/mobile-menu"
import { NavLink } from "@/components/layout/nav-link"
import { mainNavigation, site } from "@/lib/site"
import emblem from "@/public/images/rysha-emblem.svg"

interface SiteHeaderProps {
  /** Buttons at the end of the header, such as the cart. */
  actions: ReactNode
}

export function SiteHeader({ actions }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 on-maroon">
      <div className="page-width flex h-18 items-center gap-4 lg:gap-8">
        <MobileMenu />
        <Link href="/" className="flex h-full items-start gap-3">
          {/* The logo hangs over the edge of the header, like a seal. */}
          <Image src={emblem} alt="" loading="eager" className="mt-1.5 h-20 w-auto" />
          <span className="self-center font-display text-2xl tracking-tight">{site.name}</span>
        </Link>
        <nav aria-label="Main" className="ms-auto hidden lg:block">
          <ul className="flex gap-7 text-[0.9375rem] font-medium">
            {mainNavigation.map(({ label, href }) => (
              <li key={href}>
                <NavLink href={href}>{label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="-me-2 max-lg:ms-auto">{actions}</div>
      </div>
    </header>
  )
}
