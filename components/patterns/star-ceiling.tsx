import { useId, type ComponentProps } from "react"

const TILE = 64
const ARMS = 5

/** A star with five thin arms, the first one up, as they stand on the ceilings of ancient Egyptian tombs. */
function star(x: number, y: number): string {
  const corners = Array.from({ length: ARMS * 2 }, (_, i) => {
    const angle = (i * Math.PI) / ARMS - Math.PI / 2
    const distance = i % 2 === 0 ? 11 : 2.6
    return `${(x + distance * Math.cos(angle)).toFixed(2)} ${(y + distance * Math.sin(angle)).toFixed(2)}`
  })
  return `M${corners.join("L")}Z`
}

/** The night sky of ancient Egypt. It fills its parent and takes the colour of the text. */
export function StarCeiling(props: ComponentProps<"svg">) {
  const id = useId()
  return (
    <svg aria-hidden="true" {...props}>
      <pattern id={id} width={TILE} height={TILE} patternUnits="userSpaceOnUse">
        <path fill="currentColor" d={star(TILE / 4, TILE / 4) + star((TILE * 3) / 4, (TILE * 3) / 4)} />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
