"use client"

import { Suspense } from "react"

import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { formatMoney } from "@/core/money"
import { sizeLabel, type AtLeastOne, type ProductSize } from "@/core/product"
import { useHydrated } from "@/lib/use-hydrated"
import { cn } from "@/lib/utils"

import { useChosenSize } from "../use-chosen-size"
import { Sofa } from "./sofa"

/** The wall in centimetres. Everything on it is placed and sized in the same unit. */
const wall = { width: 300, height: 236 }
/** The middle of every sheet hangs at this distance from the top. */
const HANGING_LINE = 72
const WIDEST_GAP = 24

/** Hangs the sheets next to each other, in the middle of the wall. */
function hangSheets(sizes: readonly ProductSize[]) {
  const sheetsWidth = sizes.reduce((sum, { widthCm }) => sum + widthCm, 0)
  const gap = Math.min(WIDEST_GAP, (wall.width - sheetsWidth) / sizes.length)
  let left = (wall.width - sheetsWidth - gap * (sizes.length - 1)) / 2
  return sizes.map((size) => {
    const sheet = { size, left, top: HANGING_LINE - size.heightCm / 2 }
    left += size.widthCm + gap
    return sheet
  })
}

const across = (cm: number): string => `${(cm / wall.width) * 100}%`
const down = (cm: number): string => `${(cm / wall.height) * 100}%`

interface SizeWallProps {
  sizes: AtLeastOne<ProductSize>
}

/** Every size of a piece on one wall, drawn to scale. Pressing a sheet chooses its size in the order form. */
export function SizeWall({ sizes }: SizeWallProps) {
  return (
    <Suspense fallback={<Wall sizes={sizes} chosen={sizes[0]} />}>
      <WallWithChosenSize sizes={sizes} />
    </Suspense>
  )
}

function WallWithChosenSize({ sizes }: SizeWallProps) {
  const [chosen, choose] = useChosenSize(sizes)
  return <Wall sizes={sizes} chosen={chosen} onChoose={choose} />
}

interface WallProps extends SizeWallProps {
  chosen: ProductSize
  onChoose?: (sizeId: string) => void
}

function Wall({ sizes, chosen, onChoose }: WallProps) {
  const isReady = useHydrated()
  return (
    <div inert={!isReady}>
      <div
        className="relative overflow-hidden rounded-lg bg-card"
        style={{ aspectRatio: `${wall.width} / ${wall.height}` }}
      >
        <div
          className="absolute inset-x-0 bottom-0 border-t-2 border-ink/70 bg-accent"
          style={{ height: down(15) }}
        />
        <Sofa className="absolute bottom-[3%] left-1/2 -translate-x-1/2" style={{ width: across(200) }} />
        {hangSheets(sizes).map(({ size, left, top }, index) => {
          const isChosen = size.id === chosen.id
          return (
            <button
              key={size.id}
              type="button"
              aria-pressed={isChosen}
              aria-label={`${sizeLabel(size)}, ${formatMoney(size.price)}`}
              onClick={() => onChoose?.(size.id)}
              className="group absolute cursor-pointer"
              style={{
                left: across(left),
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
              />
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-full left-1/2 mt-2 -translate-x-1/2 px-1.5 text-[0.6875rem] whitespace-nowrap tabular-nums sm:mt-3 sm:text-sm",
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
        <span>
          {sizeLabel(chosen)}, {formatMoney(chosen.price)}
        </span>
        <a href="#order" className="py-1 font-medium text-link">
          Order this size
        </a>
      </p>
    </div>
  )
}
