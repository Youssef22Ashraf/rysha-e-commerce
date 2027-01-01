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
import logo from "@/public/images/rysha-logo-on-maroon.svg"

interface SiteHeaderProps {
  /** Buttons at the end of the header, such as the cart. */
  actions: ReactNode
}

export async function SiteHeader({ actions }: SiteHeaderProps) {
  const locale = await getLocale()
  const { name } = siteText[locale]
  // The logo is the name in Arabic letters, so only English readers need the name beside it.
  const isNameInLogo = locale === "ar"
  return (
    <header className="sticky top-0 z-40 on-maroon">
      <div className="page-width flex h-18 items-center gap-4 max-[22rem]:gap-2 lg:gap-8">
        <MobileMenu />
        <Link href="/" className="flex h-full items-center gap-3 max-[22rem]:gap-2">
          <Image
            src={logo}
            alt={isNameInLogo ? name : ""}
            loading="eager"
            className="h-14 w-auto max-[22rem]:h-12"
          />
          {isNameInLogo ? null : <span className="font-display text-2xl tracking-tight">{name}</span>}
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
