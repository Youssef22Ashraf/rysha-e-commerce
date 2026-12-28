import { ChevronRight } from "lucide-react"
import Link from "next/link"

import type { PageLink } from "@/lib/links"

interface BreadcrumbsProps {
  /** Parent pages, starting from the top. */
  parents: readonly PageLink[]
  current: string
}

export function Breadcrumbs({ parents, current }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-2">
        {parents.map(({ label, href }) => (
          <li key={href} className="flex items-center gap-2">
            <Link href={href} className="hover:text-primary hover:underline">
              {label}
            </Link>
            <ChevronRight className="size-4" aria-hidden="true" />
          </li>
        ))}
        <li aria-current="page" className="text-foreground">
          {current}
        </li>
      </ol>
    </nav>
  )
}
