import { comma, type Locale } from "@/core/locale"
import { toDecimal } from "@/core/money"
import type { Product } from "@/core/product"
import { addressIn } from "@/lib/pages"
import { siteText } from "@/lib/site"
import { absoluteUrl } from "@/lib/site-url"

import { pieceText } from "./text"

/** A piece and its sizes for search engines. Each size has its own price and its own address. */
export function productData({ slug, name, description, sizes, photo }: Product, locale: Locale) {
  const page = absoluteUrl(addressIn(locale, `/product/${slug}`))
  const text = pieceText[locale]
  return {
    "@type": "ProductGroup",
    productGroupID: slug,
    name,
    description,
    url: page,
    brand: { "@type": "Brand", name: siteText[locale].name },
    variesBy: "https://schema.org/size",
    hasVariant: sizes.map((size) => ({
      "@type": "Product",
      sku: `${slug}-${size.id}`,
      name: [name, text.size(size)].join(comma[locale]),
      description,
      size: text.size(size),
      ...(photo && { image: absoluteUrl(photo.src) }),
      offers: {
        "@type": "Offer",
        url: `${page}?size=${size.id}`,
        price: toDecimal(size.price),
        priceCurrency: size.price.currency,
        itemCondition: "https://schema.org/NewCondition",
        availability: "https://schema.org/InStock",
      },
    })),
  }
}
