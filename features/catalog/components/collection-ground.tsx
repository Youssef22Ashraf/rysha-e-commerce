import type { ReactNode } from "react"

import { SignPicture } from "@/components/hieroglyphs/sign"
import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { StarLattice } from "@/components/patterns/star-lattice"
import type { CollectionSlug } from "@/core/product"

interface GroundProps {
  children: ReactNode
}

/** Each art lies on its own ground: Pharaonic art on a painted sheet, Islamic art on a pattern of stars. */
export function CollectionGround({ collection, children }: GroundProps & { collection: CollectionSlug }) {
  return collection === "pharaonic" ? (
    <PaintedSheet>{children}</PaintedSheet>
  ) : (
    <StarryWall>{children}</StarryWall>
  )
}

function PaintedSheet({ children }: GroundProps) {
  return (
    <PapyrusSheet strips={[12, 8]} seed={8} className="@container size-full">
      <div className="flex h-full flex-col justify-between gap-12 p-8 md:p-10 @4xl:flex-row-reverse @4xl:items-center">
        <div className="flex h-24 items-end gap-4 @sm:gap-6 @xl:h-32 @xl:gap-8">
          <SignPicture name="eye" className="h-4/5" />
          <SignPicture name="ankh" className="h-full" />
          <SignPicture name="scarab" className="h-full" />
          <SignPicture name="lotus" className="h-3/5 @max-md:hidden" />
        </div>
        {children}
      </div>
    </PapyrusSheet>
  )
}

function StarryWall({ children }: GroundProps) {
  return (
    <div className="@container relative isolate size-full overflow-hidden on-maroon">
      <StarLattice className="absolute inset-x-0 top-0 -z-10 h-44 w-full [mask-image:linear-gradient(#000_45%,transparent)] text-ochre md:h-52 @4xl:h-full @4xl:[mask-image:linear-gradient(to_left,#000_30%,transparent_60%)] @4xl:rtl:[mask-image:linear-gradient(to_right,#000_30%,transparent_60%)]" />
      <div className="flex h-full flex-col justify-end p-8 pt-44 md:p-10 md:pt-52 @4xl:py-16">{children}</div>
    </div>
  )
}
