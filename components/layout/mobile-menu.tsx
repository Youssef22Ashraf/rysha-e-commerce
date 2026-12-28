"use client"

import { Menu } from "lucide-react"

import { NavLink } from "@/components/layout/nav-link"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { mainNavigation } from "@/lib/site"

export function MobileMenu() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="-ms-2 lg:hidden" aria-label="Open menu">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent title="Menu" className="on-maroon">
        <nav aria-label="Main">
          <ul className="space-y-1">
            {mainNavigation.map(({ label, href }) => (
              <li key={href}>
                <SheetClose asChild>
                  <NavLink href={href} className="block py-3 font-display text-2xl">
                    {label}
                  </NavLink>
                </SheetClose>
              </li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  )
}
