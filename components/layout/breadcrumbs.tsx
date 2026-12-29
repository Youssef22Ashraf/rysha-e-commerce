import { ChevronRight } from "lucide-react"
import Link from "next/link"

import { JsonLd } from "@/components/json-ld"
import type { PageLink } from "@/lib/links"
import { absoluteUrl } from "@/lib/site-url"

interface BreadcrumbsProps {
  /** Parent pages, starting from the top. */
  parents: readonly PageLink[]
  current: string
}

export function Breadcrumbs({ parents, current }: BreadcrumbsProps) {
  const steps = [
    ...parents.map(({ label, href }) => ({ name: label, item: absoluteUrl(href) })),
    { name: current },
  ]

  return (
    <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted-foreground">
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: steps.map((step, index) => ({
            "@type": "ListItem",
            position: index + 1,
            ...step,
          })),
        }}
      />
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
