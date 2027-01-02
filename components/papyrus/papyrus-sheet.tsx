import type { ComponentProps, CSSProperties } from "react"

import type { Papyrus } from "@/core/product"
import { cn } from "@/lib/utils"

import styles from "./papyrus-sheet.module.css"

interface PapyrusSheetProps extends ComponentProps<"div"> {
  /** The number of strips that run down and across. A larger sheet needs more. */
  strips?: readonly [down: number, across: number]
  /** Aged papyrus is brown. Dark words can still be read on it. */
  papyrus?: Papyrus
  /** Sheets with another number have other fibres. */
  seed?: number
  /** Lays the strips one by one when the page opens. */
  isLaid?: boolean
}

/** A papyrus sheet, laid from the fibres of two real ones. Give it a size, and put anything on it. */
export function PapyrusSheet({
  strips: [down, across] = [6, 6],
  papyrus = "natural",
  seed = 1,
  isLaid = false,
  className,
  children,
  ...props
}: PapyrusSheetProps) {
  return (
    <div
      className={cn(
        "relative isolate on-papyrus",
        styles.sheet,
        styles[papyrus],
        isLaid && styles.laid,
        className,
      )}
      {...props}
    >
      <Layer direction="down" count={down} seed={seed} />
      <Layer direction="across" count={across} seed={seed} />
      {children}
    </div>
  )
}

interface LayerProps {
  direction: "down" | "across"
  count: number
  seed: number
}

function Layer({ direction, count, seed }: LayerProps) {
  return (
    <div
      aria-hidden="true"
      data-layer={direction}
      className={cn(styles.layer, styles[direction])}
      style={{ "--count": count, "--seed": seed } as CSSProperties}
    >
      {Array.from({ length: count }, (_, i) => (
        <i key={i} className={styles.strip} style={{ "--i": i } as CSSProperties} />
      ))}
    </div>
  )
}
