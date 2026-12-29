import Image, { type ImageProps } from "next/image"

import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import type { Product } from "@/core/product"
import { cn } from "@/lib/utils"

interface ArtworkPhotoProps extends Pick<ImageProps, "className" | "sizes" | "preload"> {
  product: Pick<Product, "slug" | "photo">
}

/** Any number will do, as long as a piece always gets the same one. */
const seedOf = (slug: string): number => [...slug].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 50

/** Fills its parent, which needs a size and `relative`. A piece without a photo shows an empty sheet. */
export function ArtworkPhoto({ product: { slug, photo }, className, ...props }: ArtworkPhotoProps) {
  if (!photo) {
    return (
      <PapyrusSheet
        seed={seedOf(slug)}
        className="@container absolute inset-0 grid place-items-center text-center text-sm"
      >
        <span className="@max-[8rem]:sr-only">Photo coming soon</span>
      </PapyrusSheet>
    )
  }
  return <Image src={photo.src} alt={photo.alt} fill className={cn("object-cover", className)} {...props} />
}
