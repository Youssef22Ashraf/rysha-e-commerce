import type { ComponentProps } from "react"

const HEIGHT = 40
const STEP = 15

/** Ancient Egyptians wrote the numbers from one to nine as strokes. */
export function EgyptianNumber({ value, ...props }: { value: number } & ComponentProps<"svg">) {
  const strokes = Array.from({ length: value }, (_, i) => `M${i * STEP + 4} 4v${HEIGHT - 8}`)
  return (
    <svg viewBox={`0 0 ${value * STEP - 7} ${HEIGHT}`} role="img" aria-label={String(value)} {...props}>
      <path d={strokes.join("")} stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
    </svg>
  )
}
