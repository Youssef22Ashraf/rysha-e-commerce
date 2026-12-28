import Link from "next/link"

import { InstagramIcon } from "@/components/icons"
import { footerNavigation, site } from "@/lib/site"

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-beige-50">
      <div className="page-width flex flex-col gap-10 py-12 md:flex-row md:justify-between">
        <div className="max-w-sm space-y-4">
          <p className="font-display text-xl font-bold">
            {site.name}{" "}
            <span lang="ar" className="font-arabic text-base">
              {site.arabicName}
            </span>
          </p>
          <p className="text-sm text-muted-foreground">Papyrus art made by a family workshop in Egypt.</p>
          <a
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium hover:text-primary hover:underline"
          >
            <InstagramIcon className="size-5" />
            {site.instagram.handle}
          </a>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm text-muted-foreground">
            {footerNavigation.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className="hover:text-primary hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="page-width border-t py-6 text-sm text-muted-foreground">
        © {new Date().getFullYear()} {site.name}
      </p>
    </footer>
  )
}
