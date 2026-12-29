import type { MetadataRoute } from "next"

import { getProducts } from "@/features/catalog/queries"
import { footerNavigation } from "@/lib/site"
import { absoluteUrl } from "@/lib/site-url"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts()
  return [
    "/",
    ...footerNavigation.map(({ href }) => href),
    ...products.map(({ slug }) => `/product/${slug}`),
  ].map((path) => ({ url: absoluteUrl(path) }))
}
