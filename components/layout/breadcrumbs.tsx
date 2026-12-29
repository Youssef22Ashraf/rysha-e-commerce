import { ChevronRight } from "lucide-react"

import { JsonLd } from "@/components/json-ld"
import { Link } from "@/components/link"
import { sharedText } from "@/components/text"
import { getLocale } from "@/lib/get-locale"
import { addressIn, type Page } from "@/lib/pages"
import { absoluteUrl } from "@/lib/site-url"

interface BreadcrumbsProps {
  /** Parent pages, starting from the top. */
  parents: readonly { name: string; page: Page }[]
  current: string
}

export async function Breadcrumbs({ parents, current }: BreadcrumbsProps) {
  const locale = await getLocale()
  const steps = [
    ...parents.map(({ name, page }) => ({ name, item: absoluteUrl(addressIn(locale, page)) })),
    { name: current },
  ]

  return (
    <nav aria-label={sharedText[locale].breadcrumb} className="mb-8 text-sm text-muted-foreground">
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
        {parents.map(({ name, page }) => (
          <li key={page} className="flex items-center gap-2">
            <Link href={page} className="hover:text-primary hover:underline">
              {name}
            </Link>
            <ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </li>
        ))}
        <li aria-current="page" className="text-foreground">
          {current}
        </li>
      </ol>
    </nav>
  )
}
