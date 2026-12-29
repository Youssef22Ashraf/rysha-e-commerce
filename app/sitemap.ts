import type { MetadataRoute } from "next"

import { getProductSlugs } from "@/features/catalog/queries"
import type { Page } from "@/lib/pages"
import { footerNavigation } from "@/lib/site"
import { languagesOf } from "@/lib/site-url"

/** Every page in both languages. Each address also says where the other language is. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getProductSlugs()
  const pages: Page[] = ["/", ...footerNavigation, ...slugs.map((slug): Page => `/product/${slug}`)]
  return pages.flatMap((page) => {
    const languages = languagesOf(page)
    return [languages.en, languages.ar].map((url) => ({ url, alternates: { languages } }))
  })
}
