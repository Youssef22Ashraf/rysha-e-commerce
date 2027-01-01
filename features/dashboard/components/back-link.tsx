import { ChevronRight } from "lucide-react"

import { Link } from "@/components/link"
import type { DashboardPage } from "@/lib/pages"

/** From one thing back to the list of all of them. */
export const BackLink = ({ href, children }: { href: DashboardPage; children: string }) => (
  <Link
    href={href}
    className="-mt-2 mb-2 inline-flex items-center gap-1 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
  >
    <ChevronRight aria-hidden="true" className="size-4 -scale-x-100 rtl:scale-x-100" />
    {children}
  </Link>
)
