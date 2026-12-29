"use client"

import { Menu } from "lucide-react"
import { useState } from "react"

import { NavLink } from "@/components/layout/nav-link"
import { ThemeButton } from "@/components/layout/theme-button"
import { SearchForm } from "@/components/search-form"
import { sharedText } from "@/components/text"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { mainNavigation, pageNames } from "@/lib/site"
import { useLocale } from "@/lib/use-locale"

export function MobileMenu() {
  const locale = useLocale()
  const text = sharedText[locale]
  const [isOpen, setIsOpen] = useState(false)
  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="-ms-2 lg:hidden" aria-label={text.openMenu}>
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent title={text.menu} className="on-maroon">
        <SearchForm onSubmit={() => setIsOpen(false)} className="-mx-2" />
        <nav aria-label={text.mainMenu}>
          <ul className="space-y-1">
            {mainNavigation.map((page) => (
              <li key={page}>
                <SheetClose asChild>
                  <NavLink href={page} className="block py-3 font-display text-2xl">
                    {pageNames[locale][page]}
                  </NavLink>
                </SheetClose>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeButton className="-mx-3 self-start px-3" />
      </SheetContent>
    </Sheet>
  )
}
