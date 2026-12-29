import type { ReactNode } from "react"

/** The head of the plant, the way Egyptian artists drew it: a bell with a coloured rim. */
const bell = {
  green: "M0 0C-9 -26 -34 -58 -58 -74Q0 -98 58 -74C34 -58 9 -26 0 0Z",
  rim: "M-58 -74Q0 -98 58 -74Q66 -80 70 -88Q0 -116 -70 -88Q-66 -80 -58 -74Z",
  rays: "M0 0L-37 -79M0 0L-18 -84M0 0V-86M0 0L18 -84M0 0L37 -79",
  leaves: "M0 6Q-18 -8 -24 -34Q-8 -24 0 -4Q-7 -26 0 -46Q7 -26 0 -4Q8 -24 24 -34Q18 -8 0 6Z",
}

const bud = "M0 4C-15 -8 -17 -36 0 -66C17 -36 15 -8 0 4Z"

interface Place {
  readonly x: number
  readonly y: number
  readonly turn: number
  readonly size?: number
}

const bells: readonly Place[] = [
  { x: 240, y: 300, turn: 0, size: 0.94 },
  { x: 160, y: 342, turn: -15, size: 0.72 },
  { x: 320, y: 342, turn: 15, size: 0.72 },
]

const buds: readonly Place[] = [
  { x: 203, y: 384, turn: -7 },
  { x: 277, y: 384, turn: 7 },
]

const atEach = (places: readonly Place[], shape: ReactNode) =>
  places.map(({ x, y, turn, size = 1 }) => (
    <g key={x} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      {shape}
    </g>
  ))

const stems =
  "M240 300V462M160 342Q196 410 222 462M320 342Q284 410 258 462M203 384Q220 424 231 462M277 384Q260 424 249 462"

const water = [0, 1].map((row) => `M96 ${470 + row * 11}${"l8 -7l8 7".repeat(18)}`).join("")

/** Blocks of colour above and below a picture, as on the walls of tombs. Every third one has the same colour. */
const blocks = (first: number) => (
  <path
    d={Array.from({ length: 6 }, (_, i) => 87 + (first + i * 3) * 17)
      .map((x) => `M${x} 102h17v13h-17ZM${x} 487h17v13h-17Z`)
      .join("")}
  />
)

interface Colour {
  readonly name: string
  readonly className: string
  /** What the stencil leaves open. */
  readonly shapes: ReactNode
  /** The dark lines that appear with this colour. Some, like the water, are only lines. */
  readonly lines: ReactNode
}

const colours: readonly Colour[] = [
  {
    name: "green",
    className: "text-leaf",
    shapes: (
      <>
        {blocks(0)}
        <path d={stems} strokeWidth="7" className="fill-none stroke-current" />
        {atEach(buds, <path d={bud} />)}
        {atEach(bells, <path d={bell.green} />)}
      </>
    ),
    lines: (
      <>
        {blocks(0)}
        <path d={stems} strokeWidth="1.6" />
        {atEach(buds, <path d={bud} />)}
        {atEach(
          bells,
          <>
            <path d={bell.green} />
            <path d={bell.rays} strokeWidth="1.6" />
          </>,
        )}
        <path d={water} strokeWidth="2" />
      </>
    ),
  },
  {
    name: "ochre",
    className: "text-ochre",
    shapes: (
      <>
        {blocks(1)}
        {atEach(bells, <path d={bell.rim} />)}
      </>
    ),
    lines: (
      <>
        {blocks(1)}
        {atEach(bells, <path d={bell.rim} />)}
      </>
    ),
  },
  {
    name: "red",
    className: "text-clay",
    shapes: (
      <>
        {blocks(2)}
        <circle cx="240" cy="156" r="22" />
        {atEach(bells, <path d={bell.leaves} />)}
      </>
    ),
    lines: (
      <>
        {blocks(2)}
        <path d="M87 115V487M393 115V487" />
        <circle cx="240" cy="156" r="22" />
        <circle cx="240" cy="156" r="28" />
        {atEach(bells, <path d={bell.leaves} />)}
      </>
    ),
  },
]

/** The finished picture, colour by colour: the same plant, sun and water, in the style of ancient Egypt. */
export function Picture() {
  return colours.map(({ name, className, shapes, lines }) => (
    <g key={name} data-part="colour" className={className}>
      <g className="fill-current">{shapes}</g>
      <g strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" className="fill-none stroke-ink">
        {lines}
      </g>
    </g>
  ))
}

/** One stencil for each colour, with holes where the colour goes. */
export function Stencils() {
  return colours.map(({ name, shapes }) => (
    <g key={name} data-part="stencil">
      <mask id={`stencil-${name}`}>
        <rect width="480" height="600" className="fill-white" />
        <g className="fill-current text-black">{shapes}</g>
      </mask>
      <rect
        x="54"
        y="64"
        width="372"
        height="472"
        rx="6"
        mask={`url(#stencil-${name})`}
        strokeWidth="3"
        className="fill-pith stroke-ink"
      />
    </g>
  ))
}
