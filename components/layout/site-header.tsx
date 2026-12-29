import Image from "next/image"
import type { ReactNode } from "react"

import { LanguageLink } from "@/components/layout/language-link"
import { MobileMenu } from "@/components/layout/mobile-menu"
import { NavLink } from "@/components/layout/nav-link"
import { SearchLink } from "@/components/layout/search-link"
import { ThemeButton } from "@/components/layout/theme-button"
import { Link } from "@/components/link"
import { sharedText } from "@/components/text"
import { getLocale } from "@/lib/get-locale"
import { mainNavigation, pageNames, siteText } from "@/lib/site"
import emblem from "@/public/images/rysha-emblem.svg"

interface SiteHeaderProps {
  /** Buttons at the end of the header, such as the cart. */
  actions: ReactNode
}

export async function SiteHeader({ actions }: SiteHeaderProps) {
  const locale = await getLocale()
  return (
    <header className="sticky top-0 z-40 on-maroon">
      <div className="page-width flex h-18 items-center gap-4 max-[22rem]:gap-2 lg:gap-8">
        <MobileMenu />
        <Link href="/" className="flex h-full items-start gap-3 max-[22rem]:gap-2">
          {/* The logo hangs over the edge of the header, like a seal. */}
          <Image src={emblem} alt="" loading="eager" className="mt-1.5 h-20 w-auto max-[22rem]:h-16" />
          <span className="self-center font-display text-2xl tracking-tight rtl:tracking-normal">
            {siteText[locale].name}
          </span>
        </Link>
        <nav aria-label={sharedText[locale].mainMenu} className="ms-auto hidden lg:block">
          <ul className="flex gap-7 text-[0.9375rem] font-medium">
            {mainNavigation.map((page) => (
              <li key={page}>
                <NavLink href={page}>{pageNames[locale][page]}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="-me-2 flex items-center gap-1 max-lg:ms-auto">
          <SearchLink />
          <ThemeButton isIcon className="max-sm:hidden" />
          <LanguageLink />
          {actions}
        </div>
      </div>
    </header>
  )
}
