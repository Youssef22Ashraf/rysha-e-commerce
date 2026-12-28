import Image, { type ImageProps } from "next/image"

import type { Photo } from "@/core/product"
import { cn } from "@/lib/utils"

interface ArtworkPhotoProps extends Pick<ImageProps, "className" | "sizes" | "preload"> {
  photo?: Photo
}

/** Fills its parent, which needs a size and `relative`. */
export function ArtworkPhoto({ photo, className, ...props }: ArtworkPhotoProps) {
  if (!photo) {
    return (
      <div className="bg-beige-200 absolute inset-0 grid place-items-center p-4 text-center text-sm text-muted-foreground">
        Photo coming soon
      </div>
    )
  }
  return <Image src={photo.src} alt={photo.alt} fill className={cn("object-cover", className)} {...props} />
}
