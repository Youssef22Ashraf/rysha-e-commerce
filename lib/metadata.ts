import type { Metadata } from "next"
import { getImageProps } from "next/image"

import type { Photo } from "@/core/product"
import shareArabic from "@/public/images/share-ar.jpg"
import shareEnglish from "@/public/images/share-en.jpg"

import { getLocale } from "./get-locale"
import { addressIn, type Page } from "./pages"
import { siteText } from "./site"
import { languagesOf } from "./site-url"

const shareCard = {
  en: { picture: shareEnglish, language: "en_US" },
  ar: { picture: shareArabic, language: "ar_EG" },
}

interface PageDetails extends Pick<Metadata, "title" | "description"> {
  /** What a shared link shows. Pages without a photo show the picture of the shop. */
  photo?: Photo
}

/** Chat apps show no picture when the file is larger than a few hundred kilobytes. This copy is 1,200 pixels wide. */
const smallCopyOf = (src: string) => getImageProps({ src, alt: "", width: 600, height: 600 }).props.src

/** Everything that search engines and shared links show for a page. */
export async function pageMetadata(page: Page, { photo, ...texts }: PageDetails): Promise<Metadata> {
  const locale = await getLocale()
  const { name, sharePicture } = siteText[locale]
  const { picture, language } = shareCard[locale]
  return {
    ...texts,
    // Each page is its own main address, whatever filters or sizes follow the question mark.
    alternates: { canonical: addressIn(locale, page), languages: languagesOf(page) },
    openGraph: {
      type: "website",
      siteName: name,
      locale: language,
      url: addressIn(locale, page),
      images: photo
        ? { url: smallCopyOf(photo.src), alt: photo.alt }
        : { url: picture.src, width: picture.width, height: picture.height, alt: sharePicture },
    },
  }
}
