"use client"

import {
  ChartNoAxesCombined,
  CircleUser,
  Coins,
  Frame,
  History,
  LogOut,
  MenuIcon,
  Paintbrush,
  ReceiptText,
  Store,
  Users,
} from "lucide-react"
import { useState, type ReactNode } from "react"

import { ThemeButton } from "@/components/layout/theme-button"
import { Link, useLinkStatus } from "@/components/link"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { can, type Permission, type Role } from "@/core/permissions"
import type { DashboardPage } from "@/lib/pages"
import { useLocale, usePage, useText } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

import { leave } from "../account/sign-in-client"
import { dashboardText } from "../text"

const items = [
  { name: "overview", page: "/dashboard", needs: "reports.see", Icon: ChartNoAxesCombined },
  { name: "orders", page: "/dashboard/orders", needs: "orders.see", Icon: ReceiptText },
  { name: "work", page: "/dashboard/work", needs: "work.see", Icon: Paintbrush },
  { name: "pieces", page: "/dashboard/pieces", needs: "pieces.see", Icon: Frame },
  { name: "money", page: "/dashboard/money", needs: "money.see", Icon: Coins },
  { name: "people", page: "/dashboard/people", needs: "people.manage", Icon: Users },
  { name: "history", page: "/dashboard/history", needs: "history.see", Icon: History },
  { name: "account", page: "/dashboard/account", needs: "account.own", Icon: CircleUser },
] as const satisfies { name: string; page: DashboardPage; needs: Permission; Icon: typeof Frame }[]

/** The name of a page. It breathes while the page is on its way, so nobody taps twice. */
function PageName({ children }: { children: ReactNode }) {
  const { pending } = useLinkStatus()
  return <span className={cn(pending && "motion-safe:animate-pulse")}>{children}</span>
}

interface MenuProps {
  role: Role
  onChoose?: () => void
}

/** The pages that this person may open. The open page is written in a cartouche, like the name of a king. */
export function DashboardMenu({ role, onChoose }: MenuProps) {
  const text = useText(dashboardText)
  const open = usePage()
  return (
    <nav aria-label={text.menu}>
      <ul className="space-y-1">
        {items
          .filter(({ needs }) => can(role, needs))
          .map(({ name, page, Icon }) => {
            const isOpen =
              page === "/dashboard" ? open === page : open === page || open.startsWith(`${page}/`)
            return (
              <li key={page}>
                <Link
                  href={page}
                  onClick={onChoose}
                  aria-current={isOpen ? "page" : undefined}
                  className="relative flex h-11 items-center gap-3 rounded-full border border-transparent ps-4 pe-5 font-medium text-muted-foreground hover:bg-accent hover:text-foreground aria-[current=page]:border-ochre aria-[current=page]:text-foreground aria-[current=page]:after:absolute aria-[current=page]:after:inset-y-0 aria-[current=page]:after:end-0 aria-[current=page]:after:w-1 aria-[current=page]:after:bg-ochre"
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0" />
                  <PageName>{text[name]}</PageName>
                </Link>
              </li>
            )
          })}
      </ul>
    </nav>
  )
}

const quiet = "w-full justify-start gap-3 px-4 text-muted-foreground hover:text-foreground"

/** What belongs to the whole dashboard: the shop, the colours, and the way out. */
export function DashboardTools() {
  const locale = useLocale()
  const text = dashboardText[locale]
  return (
    <div className="space-y-1">
      <Button asChild variant="ghost" className={quiet}>
        <Link href="/">
          <Store aria-hidden="true" />
          {text.toShop}
        </Link>
      </Button>
      <ThemeButton className={quiet} />
      <Button type="button" variant="ghost" className={quiet} onClick={() => leave(locale)}>
        <LogOut aria-hidden="true" className="rtl:-scale-x-100" />
        {text.signOut}
      </Button>
    </div>
  )
}

export function MobileDashboardMenu({ role }: { role: Role }) {
  const text = useText(dashboardText)
  const [isOpen, setIsOpen] = useState(false)
  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="-ms-2" aria-label={text.openMenu}>
          <MenuIcon />
        </Button>
      </SheetTrigger>
      <SheetContent title={text.menu} className="on-maroon">
        <div className="-mx-3">
          <DashboardMenu role={role} onChoose={() => setIsOpen(false)} />
        </div>
        <div className="-mx-3 mt-auto border-t pt-4">
          <DashboardTools />
        </div>
      </SheetContent>
    </Sheet>
  )
}
