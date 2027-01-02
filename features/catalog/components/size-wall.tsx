"use client"

import Image from "next/image"
import { Suspense } from "react"

import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { comma } from "@/core/locale"
import { formatMoney } from "@/core/money"
import type { AtLeastOne, Product, ProductSize } from "@/core/product"
import { useHydrated } from "@/lib/use-hydrated"
import { useLocale } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

import { catalogText, pieceText } from "../text"
import { useChosenSize } from "../use-chosen-size"
import { Sofa } from "./sofa"

/* The wall is measured in centimetres. Everything on it is placed and sized in the same unit. */

const SOFA_WIDTH = 200
const WIDEST_GAP = 24
const FLOOR = 15

/** A sheet of this height does not fit above a sofa. It hangs beside it. */
const isAsHighAsADoor = ({ heightCm }: ProductSize) => heightCm > 130

const widthOf = (sizes: readonly ProductSize[]) => sizes.reduce((sum, { widthCm }) => sum + widthCm, 0)

/** Hangs the sheets next to each other, with the sofa under the middle of those that fit above it. */
function furnish(sizes: readonly ProductSize[]) {
  const high = sizes.filter(isAsHighAsADoor)
  const aboveSofa = sizes.filter((size) => !isAsHighAsADoor(size))
  const wall = high.length > 0 ? { width: 384, height: 250 } : { width: 300, height: 236 }
  const besideSofa = high.length > 0 ? widthOf(high) + WIDEST_GAP * high.length : 0
  const space = wall.width - besideSofa

  const gap = Math.min(WIDEST_GAP, (space - widthOf(aboveSofa)) / (aboveSofa.length + 1))
  const first = (space - widthOf(aboveSofa) - gap * (aboveSofa.length - 1)) / 2
  return {
    wall,
    sofa: (space - SOFA_WIDTH) / 2,
    sheets: [
      ...aboveSofa.map((size, index) => ({
        size,
        start: first + widthOf(aboveSofa.slice(0, index)) + gap * index,
        // The middle of every sheet hangs at the same height.
        top: 72 - size.heightCm / 2,
      })),
      ...high.map((size, index) => ({
        size,
        start: space + widthOf(high.slice(0, index)) + WIDEST_GAP * index,
        // Under it is room for its label, above the floor.
        top: 8,
      })),
    ],
  }
}

interface SizeWallProps extends Pick<Product, "photo" | "morePhotos"> {
  sizes: AtLeastOne<ProductSize>
}

/** Every size of a piece on one wall, drawn to scale. Pressing a sheet chooses its size in the order form. */
export function SizeWall(props: SizeWallProps) {
  return (
    <Suspense fallback={<Wall {...props} chosen={props.sizes[0]} />}>
      <WallWithChosenSize {...props} />
    </Suspense>
  )
}

function WallWithChosenSize(props: SizeWallProps) {
  const [chosen, choose] = useChosenSize(props.sizes)
  return <Wall {...props} chosen={chosen} onChoose={choose} />
}

interface WallProps extends SizeWallProps {
  chosen: ProductSize
  onChoose?: (sizeId: string) => void
}

function Wall({ sizes, photo, morePhotos = [], chosen, onChoose }: WallProps) {
  const isReady = useHydrated()
  const locale = useLocale()
  const { wall, sofa, sheets } = furnish(sizes)
  const across = (cm: number) => `${(cm / wall.width) * 100}%`
  const down = (cm: number) => `${(cm / wall.height) * 100}%`
  const isCrowded = wall.width > 300
  /** The piece itself hangs on the wall. Without a photo of the sheet, an empty one does. */
  const photoOf = ({ id }: ProductSize) =>
    morePhotos.find(({ sizeId }) => sizeId === id) ?? (photo?.isRoom ? undefined : photo)
  const describe = (size: ProductSize) =>
    [pieceText[locale].size(size), formatMoney(size.price, locale)].join(comma[locale])
  return (
    <div inert={!isReady}>
      <div
        className="relative overflow-hidden rounded-lg bg-card"
        style={{ aspectRatio: `${wall.width} / ${wall.height}` }}
      >
        <div
          className="absolute inset-x-0 bottom-0 border-t-2 border-ink/70 bg-accent"
          style={{ height: down(FLOOR) }}
        />
        <Sofa
          className="absolute bottom-[3%]"
          style={{ width: across(SOFA_WIDTH), insetInlineStart: across(sofa) }}
        />
        {sheets.map(({ size, start, top }, index) => {
          const isChosen = size.id === chosen.id
          const hanging = photoOf(size)
          return (
            <button
              key={size.id}
              type="button"
              aria-pressed={isChosen}
              aria-label={describe(size)}
              onClick={() => onChoose?.(size.id)}
              className="group absolute cursor-pointer"
              style={{
                insetInlineStart: across(start),
                top: down(top),
                width: across(size.widthCm),
                height: down(size.heightCm),
              }}
            >
              <PapyrusSheet
                seed={index + 3}
                strips={[Math.ceil(size.widthCm / 10) + 1, Math.ceil(size.heightCm / 10) + 1]}
                className={cn(
                  "size-full transition-opacity",
                  !isChosen && "opacity-50 group-hover:opacity-100",
                )}
              >
                {hanging ? (
                  <Image
                    src={hanging.src}
                    alt=""
                    fill
                    sizes={`(min-width: 64rem) ${Math.round((size.widthCm / wall.width) * 46)}rem, ${Math.round((size.widthCm / wall.width) * 92)}vw`}
                    className="object-contain"
                  />
                ) : null}
              </PapyrusSheet>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-full left-1/2 mt-2 -translate-x-1/2 px-1.5 text-[0.6875rem] whitespace-nowrap tabular-nums sm:mt-3 sm:text-sm",
                  isCrowded && "max-sm:hidden",
                  isChosen && "rounded-full bg-primary font-medium text-primary-foreground sm:px-2.5",
                )}
              >
                {size.widthCm} × {size.heightCm}
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-4 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
        <span>{describe(chosen)}</span>
        <a href="#order" className="py-1 font-medium text-link">
          {catalogText[locale].orderSize}
        </a>
      </p>
    </div>
  )
}
