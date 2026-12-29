import type { ComponentProps, CSSProperties } from "react"

import { cn } from "@/lib/utils"

import styles from "./painted.module.css"
import { Sign } from "./sign"
import { placeSigns } from "./sign-layout"
import type { SignName } from "./sign-shapes"

/** The space inside the rope. */
const inner = { x: 58, y: 58, width: 144, height: 292 }

/** The knot is plaited from upright cords. */
const knotBox = { x: 80, y: 372, width: 100, height: 88, rx: 4 }
const CORDS = 5
const TURNS = 6

interface CartoucheProps extends Omit<ComponentProps<"svg">, "children"> {
  signs: readonly SignName[]
  /** Read out by screen readers. */
  label: string
  /** Draws the cartouche and then the signs, one by one. */
  isPainted?: boolean
}

/** The knotted rope that ancient scribes drew around royal names, with signs inside. */
export function Cartouche({ signs, label, isPainted = false, className, ...props }: CartoucheProps) {
  return (
    <svg
      viewBox="0 0 260 470"
      role="img"
      aria-label={label}
      className={cn(isPainted && styles.painted, className)}
      {...props}
    >
      <Rope />
      {placeSigns(signs, inner).map(({ name, x, y, scale }, index) => (
        <g
          key={`${index} ${name}`}
          transform={`translate(${(inner.x + x).toFixed(1)} ${(inner.y + y).toFixed(1)}) scale(${scale.toFixed(3)})`}
          style={{ "--step": index + 2 } as CSSProperties}
        >
          <Sign name={name} scale={scale} />
        </g>
      ))}
    </svg>
  )
}

function Rope() {
  const cord = knotBox.width / CORDS
  const turn = knotBox.height / TURNS
  const cords = Array.from({ length: CORDS }, (_, i) => knotBox.x + i * cord)
  // Every cord carries slanted bands, and its neighbour slants the other way, which makes chevrons.
  const bands = cords.flatMap((x, column) =>
    Array.from({ length: TURNS / 2 }, (_, row) => {
      const slant = column % 2 === 0 ? turn / 2 : -turn / 2
      const top = knotBox.y + (row * 2 + 0.75) * turn
      return `M${x} ${top - slant / 2}l${cord} ${slant}v${turn}l${-cord} ${-slant}z`
    }),
  )
  const cut = loop(46, 36, 168, 348)
  const bar = { x: 3, y: 410, width: 254, height: 36, rx: 18 }
  return (
    <>
      <g className={styles.paint}>
        <path className="fill-ochre" fillRule="evenodd" d={loop(20, 10, 220, 400) + cut} />
        <path className="fill-straw" fillRule="evenodd" d={loop(38, 28, 184, 364) + cut} />
        <rect className="fill-ochre" {...bar} />
      </g>
      <g className={cn("fill-none stroke-ink", styles.ink)} strokeWidth="2.6">
        <path d={loop(20, 10, 220, 400) + cut} />
        <path strokeWidth="1.4" d={loop(38, 28, 184, 364)} />
        <rect {...bar} />
      </g>
      <g className={styles.paint}>
        <rect className="fill-straw" {...knotBox} />
        <path className="fill-ochre" d={bands.join("")} />
      </g>
      <g className={cn("fill-none stroke-ink", styles.ink)} strokeWidth="2.6" strokeLinejoin="round">
        <rect {...knotBox} />
        <path strokeWidth="1" d={bands.join("")} />
        <path
          strokeWidth="1.8"
          d={cords
            .slice(1)
            .map((x) => `M${x} ${knotBox.y}v${knotBox.height}`)
            .join("")}
        />
      </g>
    </>
  )
}

/** A rounded loop, as wide as its two half circles. */
function loop(x: number, y: number, width: number, height: number): string {
  const r = width / 2
  return `M${x} ${y + r}a${r} ${r} 0 0 1 ${width} 0v${height - width}a${r} ${r} 0 0 1-${width} 0z`
}
