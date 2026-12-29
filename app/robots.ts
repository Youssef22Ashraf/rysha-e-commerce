import type { MetadataRoute } from "next"

import { absoluteUrl } from "@/lib/site-url"

/** Search engines may open every page. Pages that should stay out of the results say so themselves. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: absoluteUrl("/sitemap.xml") }
}
