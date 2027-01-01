"use client"

import { X, ZoomIn, ZoomOut } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { sharedText } from "@/components/text"
import { Button } from "@/components/ui/button"
import type { Photo } from "@/core/product"
import { useText } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

import { followGestures } from "../photo-gestures"
import { photoText } from "../text"

interface PhotoViewerProps {
  /** What the photo shows: the name of the piece, or the words under the photo. */
  name: string
  photo: Photo
  /** The same photo on the page, already loaded. The viewer grows out of it, and shows it until the large one is there. */
  thumbnail: HTMLImageElement
  onClose: () => void
}

/**
 * The whole photo on the whole screen. The browser itself keeps the keyboard and screen readers inside a `dialog`,
 * and closes it with Escape or with the Back button of Android.
 */
export function PhotoViewer({ name, photo, thumbnail, onClose }: PhotoViewerProps) {
  const text = useText(photoText)
  const { close } = useText(sharedText)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const gestures = useRef<ReturnType<typeof followGestures>>(null)
  const [isEnlarged, setIsEnlarged] = useState(false)

  useEffect(() => {
    const [dialog, stage, image] = [dialogRef.current, stageRef.current, imageRef.current]
    if (!dialog || !stage || !image) return
    if (!dialog.open) dialog.showModal()
    gestures.current = followGestures(stage, image, {
      photo: { width: thumbnail.naturalWidth, height: thumbnail.naturalHeight },
      from: thumbnail.getBoundingClientRect(),
      onChange: setIsEnlarged,
      onClose: () => dialog.close(),
    })
    return gestures.current.stop
  }, [thumbnail])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-label={text.photoOf(name)}
      aria-describedby="photo-keys"
      className="fixed inset-0 m-0 size-full max-h-none max-w-none animate-in touch-none overflow-clip on-maroon outline-none select-none fade-in backdrop:bg-background motion-reduce:animate-none!"
    >
      <p id="photo-keys" className="sr-only">
        {text.keys}
      </p>
      <div
        ref={stageRef}
        className={cn(
          "absolute inset-0",
          isEnlarged ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in",
        )}
      >
        <Image
          ref={imageRef}
          src={photo.src}
          alt={photo.alt}
          fill
          loading="eager"
          draggable={false}
          // Phones get a file of about 2,000 pixels, also when they are held sideways. Larger ones only cost data there.
          sizes={`(max-height: 30rem) 640px, ${isEnlarged ? 150 : 100}vw`}
          className="bg-contain bg-center bg-no-repeat object-contain"
          style={{ backgroundImage: `url("${thumbnail.currentSrc}")` }}
        />
      </div>
      <div className="absolute end-0 top-0 flex rounded-es-lg bg-background p-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label={isEnlarged ? text.showWhole : text.enlarge}
          onClick={() => gestures.current?.toggle()}
        >
          {isEnlarged ? <ZoomOut /> : <ZoomIn />}
        </Button>
        <Button variant="ghost" size="icon" aria-label={close} onClick={() => dialogRef.current?.close()}>
          <X />
        </Button>
      </div>
    </dialog>
  )
}
