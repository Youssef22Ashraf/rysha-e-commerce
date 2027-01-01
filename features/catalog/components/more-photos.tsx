import type { Product } from "@/core/product"
import { getText } from "@/lib/get-locale"

import { columnsFor } from "../equal-heights"
import { photoText } from "../text"
import { SilentFilm } from "./silent-film"
import { ZoomablePhoto } from "./zoomable-photo"

/** The same piece from nearby, or in other colours. All photos have the same height, and each keeps its own shape. */
export async function MorePhotos({ slug, photos }: { slug: string; photos: Product["morePhotos"] }) {
  if (!photos?.length) return null
  const { more } = await getText(photoText)
  return (
    <ul aria-label={more} className="mt-6 grid gap-4" style={{ gridTemplateColumns: columnsFor(photos) }}>
      {photos.map((photo) => (
        <li key={photo.src}>
          <div className="relative" style={{ aspectRatio: photo.width / photo.height }}>
            {photo.film ? (
              <SilentFilm photo={photo} />
            ) : (
              <ZoomablePhoto
                product={{ slug, name: photo.caption, photo }}
                isSmall
                sizes="(min-width: 80rem) 18rem, (min-width: 48rem) 22vw, 45vw"
              />
            )}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{photo.caption}</p>
        </li>
      ))}
    </ul>
  )
}
