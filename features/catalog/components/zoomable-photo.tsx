"use client"

import { ZoomIn } from "lucide-react"
import { useState, type ComponentProps, type MouseEvent } from "react"

import type { Product } from "@/core/product"
import { useText } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

import { photoText } from "../text"
import { ArtworkPhoto } from "./artwork-photo"
import { PhotoViewer } from "./photo-viewer"

interface ZoomablePhotoProps extends Omit<ComponentProps<typeof ArtworkPhoto>, "product"> {
  product: Pick<Product, "slug" | "name" | "photo">
  /** A small photo only has room for a sign. */
  isSmall?: boolean
}

/**
 * The photo of a piece, which opens on the whole screen. Before the page and its photo are ready, the link opens the
 * file itself, and there the browser can enlarge it too.
 */
export function ZoomablePhoto({ product, isSmall = false, ...props }: ZoomablePhotoProps) {
  const { lookCloser } = useText(photoText)
  const [thumbnail, setThumbnail] = useState<HTMLImageElement | null>(null)
  const { name, photo } = product
  const picture = <ArtworkPhoto product={product} {...props} />
  if (!photo) return picture

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // With one of these keys, the visitor wants a new tab or window.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    // On a page that two fingers have already enlarged, the viewer would be cut off. The file is not.
    if (visualViewport && visualViewport.scale > 1.1) return
    const image = event.currentTarget.querySelector("img")
    if (!image?.naturalWidth) return
    event.preventDefault()
    // The browser returns here when the photo closes. Safari does not focus a link that is clicked.
    event.currentTarget.focus({ preventScroll: true })
    setThumbnail(image)
  }

  return (
    <>
      <a
        href={photo.src}
        onClick={handleClick}
        aria-haspopup="dialog"
        className="group absolute inset-0 cursor-zoom-in"
      >
        {picture}
        <span
          className={cn(
            "absolute flex items-center gap-2 rounded-full bg-card text-sm font-medium group-hover:bg-accent",
            isSmall ? "end-2 bottom-2 p-2" : "end-3 bottom-3 px-4 py-2",
          )}
        >
          <ZoomIn aria-hidden="true" className="size-4.5" />
          <span className={cn(isSmall && "sr-only")}>{lookCloser}</span>
        </span>
      </a>
      {thumbnail ? (
        <PhotoViewer name={name} photo={photo} thumbnail={thumbnail} onClose={() => setThumbnail(null)} />
      ) : null}
    </>
  )
}
