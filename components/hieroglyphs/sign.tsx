import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import styles from "./painted.module.css"
import { signShapes, type SignName, type SignShape } from "./sign-shapes"

const paint: Record<SignShape["paint"], string> = {
  ochre: "fill-ochre",
  straw: "fill-straw",
  leaf: "fill-leaf",
  clay: "fill-clay",
}

interface SignProps {
  name: SignName
  /** The size the sign is shown at. Lines stay equally thick at every size. */
  scale?: number
}

/** One hieroglyph, with ink lines over a flat colour. It belongs inside an `svg`. */
export function Sign({ name, scale = 1 }: SignProps) {
  const { outside, inside, paint: color } = signShapes[name]
  return (
    <>
      <path d={outside} className={cn(paint[color], styles.paint)} />
      <path
        d={outside + inside}
        strokeWidth={1.2 / scale}
        strokeLinejoin="round"
        className={cn("fill-ink stroke-ink", styles.ink)}
      />
    </>
  )
}

/** A single sign as a decoration. */
export function SignPicture({ name, ...props }: { name: SignName } & ComponentProps<"svg">) {
  const { width, height } = signShapes[name]
  return (
    <svg viewBox={`-4 -4 ${width + 8} ${height + 8}`} aria-hidden="true" {...props}>
      <Sign name={name} scale={0.25} />
    </svg>
  )
}
