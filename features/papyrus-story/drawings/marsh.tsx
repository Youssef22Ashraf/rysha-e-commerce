const RAYS = 58

/** The head of the plant is a round brush of thin green rays. */
const rays = Array.from({ length: RAYS }, (_, i) => {
  const angle = (i / (RAYS - 1) - 0.5) * 3.7
  const length = 50 + 6 * Math.sin(i * 2.4)
  const side = Math.sin(angle)
  const x = side * length
  const y = -Math.cos(angle) * length + 7 * side ** 2
  return {
    line: `M0 0Q${(x * 0.45).toFixed(1)} ${(y * 0.6 - 7).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`,
    tip: `M${x.toFixed(1)} ${y.toFixed(1)}l${side.toFixed(1)} 0.6`,
  }
})

/** Where the stems stand and where their heads open. The one in the middle is the one the story follows. */
const plants = [
  { foot: 138, head: [112, 282], size: 0.7 },
  { foot: 168, head: [152, 206], size: 0.86 },
  { foot: 206, head: [204, 262], size: 0.62 },
  { foot: 274, head: [280, 226], size: 0.7 },
  { foot: 308, head: [326, 176], size: 0.9 },
  { foot: 338, head: [368, 270], size: 0.74 },
] as const

const middlePlant = { foot: 240, head: [240, 132], size: 1.08 } as const

const WATER_LINE = 404

interface PlantProps {
  foot: number
  head: readonly [x: number, y: number]
  size: number
}

function Plant({ foot, head: [x, y], size }: PlantProps) {
  const lean = x - foot
  const stem = `M${foot} ${WATER_LINE + 20}Q${foot + lean * 0.4} ${(WATER_LINE + y) / 2} ${x} ${y}`
  return (
    <>
      <path d={stem} strokeWidth={3 + 3.6 * size} className="fill-none stroke-ink" />
      <path d={stem} strokeWidth={3.6 * size} className="fill-none stroke-leaf" />
      <use href="#papyrus-head" transform={`translate(${x} ${y}) rotate(${lean * 0.4}) scale(${size})`} />
    </>
  )
}

const ripple = (x: number, y: number, teeth: number): string => `M${x} ${y}${"l6 -6l6 6".repeat(teeth)}`

/** Papyrus where it grows: in shallow water, in front of the sun. */
export function Marsh() {
  return (
    // Drawn around the point 240, 270, and moved to the middle of the stage.
    <g transform="translate(-28.8 -2.4) scale(1.12)">
      <defs>
        <g id="papyrus-head" className="fill-none" strokeLinecap="round">
          <path d={rays.map(({ line }) => line).join("")} strokeWidth="1.5" className="stroke-leaf" />
          <path d={rays.map(({ tip }) => tip).join("")} strokeWidth="2.6" className="stroke-clay" />
          <path
            d="M-2.5 4Q-9 -4 -11 -15Q-5 -10 0 -2Q5 -10 11 -15Q9 -4 2.5 4Z"
            strokeWidth="1.5"
            strokeLinejoin="round"
            className="fill-leaf stroke-ink"
          />
        </g>
      </defs>
      <circle data-part="sun" cx="240" cy="270" r="196" className="fill-ochre" />
      <g data-part="neighbours">
        {plants.map((plant) => (
          <Plant key={plant.foot} {...plant} />
        ))}
      </g>
      <g data-part="middlePlant">
        <Plant {...middlePlant} />
      </g>
      <g data-part="marshWater">
        <path d={`M96.7 ${WATER_LINE}A196 196 0 0 0 383.3 ${WATER_LINE}Z`} className="fill-water" />
        <path
          d={ripple(116, 420, 5) + ripple(208, 420, 5) + ripple(292, 420, 6) + ripple(150, 439, 15)}
          strokeWidth="2.2"
          strokeLinejoin="round"
          className="fill-none stroke-ink"
        />
      </g>
    </g>
  )
}
