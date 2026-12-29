import { toDecimal } from "@/core/money"
import { sizeLabel, type Product } from "@/core/product"
import { site } from "@/lib/site"
import { absoluteUrl } from "@/lib/site-url"

/** A piece and its sizes for search engines. Each size has its own price and its own address. */
export function productData({ slug, name, description, sizes, photo }: Product) {
  const page = absoluteUrl(`/product/${slug}`)
  return {
    "@type": "ProductGroup",
    productGroupID: slug,
    name,
    description,
    url: page,
    brand: { "@type": "Brand", name: site.name },
    variesBy: "https://schema.org/size",
    hasVariant: sizes.map((size) => ({
      "@type": "Product",
      sku: `${slug}-${size.id}`,
      name: `${name}, ${sizeLabel(size)}`,
      description,
      size: sizeLabel(size),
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
