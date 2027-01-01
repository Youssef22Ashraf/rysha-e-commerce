import { Cartouche } from "@/components/hieroglyphs/cartouche"
import { InstagramIcon } from "@/components/icons"
import { Link } from "@/components/link"
import { sharedText } from "@/components/text"
import { getLocale } from "@/lib/get-locale"
import { footerNavigation, instagram, pageNames, siteText } from "@/lib/site"

export async function SiteFooter() {
  const locale = await getLocale()
  const text = sharedText[locale]
  return (
    <footer className="mt-24 on-maroon">
      <div className="page-width grid gap-10 py-14 md:grid-cols-[auto_1fr_auto] md:gap-12">
        {/* The seal of the shop at the end of every page. Its signs write Rysha. */}
        <Cartouche signs={["mouth", "twoReeds", "pool", "vulture"]} className="h-36 w-auto" />
        <div className="space-y-4">
          <p className="max-w-xs text-lg text-pretty">{text.aboutWorkshop}</p>
          <a
            href={instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-medium text-link"
          >
            <InstagramIcon className="size-5" />
            <bdi dir="ltr">{instagram.handle}</bdi>
          </a>
        </div>
        <nav aria-label={text.footerMenu}>
          <ul className="grid grid-cols-2 gap-x-12 gap-y-3">
            {footerNavigation.map((page) => (
              <li key={page}>
                <Link
                  href={page}
                  className="decoration-ochre decoration-2 underline-offset-4 hover:underline"
                >
                  {pageNames[locale][page]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="page-width border-t py-5 text-sm text-muted-foreground">
        © {new Date().getFullYear()} {siteText[locale].name}
      </p>
    </footer>
  )
}
