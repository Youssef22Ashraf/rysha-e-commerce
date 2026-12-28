import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

import { MobileMenu } from "@/components/layout/mobile-menu"
import { NavLink } from "@/components/layout/nav-link"
import { mainNavigation, site } from "@/lib/site"
import emblem from "@/public/images/rysha-emblem.png"

interface SiteHeaderProps {
  /** Buttons on the right side, such as the cart. */
  actions: ReactNode
}

export function SiteHeader({ actions }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-sm">
      <div className="page-width flex items-center justify-between gap-6 py-3">
        <div className="flex items-center gap-1">
          <MobileMenu />
          <Link href="/" className="flex items-center gap-3">
            <Image src={emblem} alt="" className="size-11 rounded-md" loading="eager" sizes="44px" />
            <span className="font-display text-xl font-bold">
              {site.name}{" "}
              <span lang="ar" className="font-arabic text-base font-normal text-muted-foreground">
                {site.arabicName}
              </span>
            </span>
          </Link>
        </div>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-7 text-sm font-medium">
            {mainNavigation.map(({ label, href }) => (
              <li key={href}>
                <NavLink href={href}>{label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        {actions}
      </div>
    </header>
  )
}
