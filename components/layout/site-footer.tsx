import Image from "next/image"
import Link from "next/link"

import { InstagramIcon } from "@/components/icons"
import { footerNavigation, site } from "@/lib/site"
import emblem from "@/public/images/rysha-emblem.svg"

export function SiteFooter() {
  return (
    <footer className="mt-24 on-maroon">
      <div className="page-width grid gap-10 py-14 md:grid-cols-[auto_1fr_auto] md:gap-12">
        <Image src={emblem} alt="" className="h-28 w-auto" />
        <div className="space-y-4">
          <p className="max-w-xs text-lg text-pretty">
            Papyrus art from a family workshop in Egypt. We show new work on Instagram first.
          </p>
          <a
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-medium text-link"
          >
            <InstagramIcon className="size-5" />
            {site.instagram.handle}
          </a>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-12 gap-y-3">
            {footerNavigation.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="decoration-ochre decoration-2 underline-offset-4 hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="page-width border-t py-5 text-sm text-muted-foreground">
        © {new Date().getFullYear()} {site.name}
      </p>
    </footer>
  )
}
