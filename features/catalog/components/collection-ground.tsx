import Image from "next/image"
import type { ReactNode } from "react"

import { StarCeiling } from "@/components/patterns/star-ceiling"
import { StarLattice } from "@/components/patterns/star-lattice"
import type { CollectionSlug, Product } from "@/core/product"
import { cn } from "@/lib/utils"

import { columnsFor } from "../equal-heights"

interface CollectionGroundProps {
  collection: CollectionSlug
  /** The pieces that hang on it. Only photos that show nothing but the sheet can hang there. */
  pieces?: readonly Product[]
  children: ReactNode
}

/** Each art hangs under its own stars: those of an Egyptian tomb ceiling, or those of Islamic tiles. */
const grounds = {
  pharaonic: { colours: "on-lapis", Stars: StarCeiling },
  islamic: { colours: "on-maroon", Stars: StarLattice },
}

const HANGING = 3

export function CollectionGround({ collection, pieces = [], children }: CollectionGroundProps) {
  const { colours, Stars } = grounds[collection]
  const photos = pieces.flatMap(({ photo }) => (photo && !photo.isRoom ? [photo] : [])).slice(0, HANGING)
  const isWall = photos.length > 0
  return (
    <div className={cn("@container relative isolate flex size-full flex-col overflow-hidden", colours)}>
      <Stars
        className={cn(
          "absolute inset-x-0 top-0 -z-10 w-full text-ochre",
          isWall
            ? "h-2/3 [mask-image:linear-gradient(#000_55%,transparent)]"
            : "h-44 [mask-image:linear-gradient(#000_45%,transparent)] md:h-52 @4xl:h-full @4xl:[mask-image:linear-gradient(to_left,#000_30%,transparent_60%)] @4xl:rtl:[mask-image:linear-gradient(to_right,#000_30%,transparent_60%)]",
        )}
      />
      {isWall ? (
        // Every wall is equally high. On it, each sheet keeps its own shape.
        <div
          className="mx-6 mt-10 grid aspect-5/2 gap-4 @md:mx-10 @md:mt-12 @md:gap-6"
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
      ) : null}
      <div
        className={cn("flex grow flex-col p-8 md:p-10", !isWall && "justify-end pt-44 md:pt-52 @4xl:py-16")}
      >
        {children}
      </div>
    </div>
  )
}
