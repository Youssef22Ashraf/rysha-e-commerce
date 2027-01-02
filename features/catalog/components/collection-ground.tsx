import Image from "next/image"
import type { ReactNode } from "react"

import { StarLattice } from "@/components/patterns/star-lattice"
import { WingedSun } from "@/components/winged-sun/winged-sun"
import type { CollectionSlug, Photo, Product } from "@/core/product"
import { cn } from "@/lib/utils"

import { columnsFor } from "../equal-heights"

interface CollectionGroundProps {
  collection: CollectionSlug
  /** The pieces that hang on it. Only photos that show nothing but the sheet can hang there. */
  pieces?: readonly Product[]
  children: ReactNode
}

interface GroundProps {
  photos: readonly Photo[]
  children: ReactNode
}

const HANGING = 3

/** Each art has its own place: the gate of an Egyptian temple, or a wall with the stars of Islamic tiles. */
export function CollectionGround({ collection, pieces = [], children }: CollectionGroundProps) {
  const photos = pieces.flatMap(({ photo }) => (photo && !photo.isRoom ? [photo] : [])).slice(0, HANGING)
  const Ground = collection === "pharaonic" ? TempleGate : TileWall
  return <Ground photos={photos}>{children}</Ground>
}

/* "Hidden" instead of "clip" would make it a place that scrolls, and the wings would wait for that. */
const ground = "@container relative isolate flex size-full flex-col overflow-clip"
const words = "flex grow flex-col p-8 md:p-10"

/** The glow behind the sun is sprayed like the sky of the zodiac piece. */
function TempleGate({ photos, children }: GroundProps) {
  const hasPieces = photos.length > 0
  return (
    <div className={cn(ground, "on-lapis bg-[radial-gradient(56%_20rem_at_50%_4rem,#3565e6,transparent)]")}>
      {/* On a narrow screen the tips of the wings reach beyond the edges, so that the feathers stay large. */}
      <WingedSun
        isAtTop={!hasPieces}
        className="mt-4 w-[max(100%-1.5rem,34rem)] max-w-none shrink-0 self-center"
      />
      <HangingPieces photos={photos} className="mt-6" />
      <div className={cn(words, !hasPieces && "pt-6 text-center md:pt-6")}>{children}</div>
    </div>
  )
}

function TileWall({ photos, children }: GroundProps) {
  const hasPieces = photos.length > 0
  return (
    <div className={cn(ground, "on-maroon")}>
      <StarLattice
        className={cn(
          "absolute inset-x-0 top-0 -z-10 w-full text-ochre",
          hasPieces
            ? "h-2/3 [mask-image:linear-gradient(#000_55%,transparent)]"
            : "h-44 [mask-image:linear-gradient(#000_45%,transparent)] md:h-52 @4xl:h-full @4xl:[mask-image:linear-gradient(to_left,#000_30%,transparent_60%)] @4xl:rtl:[mask-image:linear-gradient(to_right,#000_30%,transparent_60%)]",
        )}
      />
      {/* Beside the temple gate, the pieces hang as high as those below its wings. */}
      <HangingPieces photos={photos} className="mt-10 md:mt-[calc(max(100cqi-1.5rem,34rem)*0.145+2.5rem)]" />
      <div className={cn(words, !hasPieces && "justify-end pt-44 md:pt-52 @4xl:py-16")}>{children}</div>
    </div>
  )
}

/** Every wall is equally high. On it, each sheet keeps its own shape. */
function HangingPieces({ photos, className }: { photos: readonly Photo[]; className: string }) {
  if (photos.length === 0) return null
  return (
    <div
      className={cn("mx-6 grid aspect-5/2 gap-4 @md:mx-10 @md:gap-6", className)}
      style={{ gridTemplateColumns: columnsFor(photos) }}
    >
      {photos.map(({ src }) => (
        <div key={src} className="relative">
          <Image
            src={src}
            alt=""
            fill
            sizes="(min-width: 80rem) 16rem, (min-width: 48rem) 20vw, 45vw"
            className="object-contain drop-shadow-sheet"
          />
        </div>
      ))}
    </div>
  )
}
