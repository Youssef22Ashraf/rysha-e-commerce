"use client"

import { Pause, Play } from "lucide-react"
import { useRef, useState } from "react"

import type { MorePhoto } from "@/core/product"
import { useHydrated } from "@/lib/use-hydrated"
import { useText } from "@/lib/use-locale"

import { photoText } from "../text"

/**
 * A short film without sound. It waits for the visitor, so nobody loads it or sees it move without wanting to.
 * It gets its address with the first press on play: Safari may load a film with an address, whatever `preload` says.
 */
export function SilentFilm({ photo }: { photo: MorePhoto }) {
  const { src, alt, caption, width, height } = photo
  const text = useText(photoText)
  const isReady = useHydrated()
  const filmRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  function toggle() {
    const film = filmRef.current
    if (!film || !photo.film) return
    if (!film.src) film.src = photo.film
    // A browser may refuse to play, for example to save power. Then the picture simply stays.
    if (film.paused) film.play().catch(() => {})
    else film.pause()
  }

  return (
    <div className="relative size-full">
      <video
        ref={filmRef}
        poster={src}
        width={width}
        height={height}
        aria-label={alt}
        muted
        loop
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="size-full object-cover"
      />
      <button
        type="button"
        disabled={!isReady}
        onClick={toggle}
        aria-label={isPlaying ? text.pause(caption) : text.play(caption)}
        className="group absolute inset-0 cursor-pointer"
      >
        <span className="absolute end-2 bottom-2 rounded-full bg-card p-2 group-hover:bg-accent">
          {isPlaying ? (
            <Pause aria-hidden="true" className="size-4.5" />
          ) : (
            <Play aria-hidden="true" className="size-4.5" />
          )}
        </span>
      </button>
    </div>
  )
}
