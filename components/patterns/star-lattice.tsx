import { useId, type ComponentProps } from "react"

const TILE = 88
const STAR_POINTS = 8

/** The corners of a star, with its first point to the right. */
function star(radius: number, waist: number): string {
  const corners = Array.from({ length: STAR_POINTS * 2 }, (_, i) => {
    const angle = (i * Math.PI) / STAR_POINTS
    const distance = i % 2 === 0 ? radius : waist
    const place = (value: number) => (TILE / 2 + distance * value).toFixed(2)
    return `${place(Math.cos(angle))} ${place(Math.sin(angle))}`
  })
  return `M${corners.join("L")}Z`
}

/** Two squares turned against each other make an eight-pointed star. This is how deep its corners are. */
const WAIST = Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8)

/** The star and cross pattern of Islamic tiles. It fills its parent and takes the colour of the text. */
export function StarLattice(props: ComponentProps<"svg">) {
  const id = useId()
  const radius = TILE / 2
  return (
    <svg aria-hidden="true" {...props}>
      <pattern id={id} width={TILE} height={TILE} patternUnits="userSpaceOnUse">
        <g fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round">
          <path d={star(radius, radius * WAIST)} />
          <path d={star(radius * 0.62, radius * 0.62 * WAIST)} />
          <circle cx={radius} cy={radius} r={radius * 0.2} />
        </g>
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
