import { Fragment } from "react"

/** The head of the plant, the way Egyptian artists drew it: a bell with a coloured rim. */
const bell = {
  green: "M0 0C-9 -26 -34 -58 -58 -74Q0 -98 58 -74C34 -58 9 -26 0 0Z",
  rim: "M-58 -74Q0 -98 58 -74Q66 -80 70 -88Q0 -116 -70 -88Q-66 -80 -58 -74Z",
  rays: "M0 0L-37 -79M0 0L-18 -84M0 0V-86M0 0L18 -84M0 0L37 -79",
  leaves: "M0 6Q-18 -8 -24 -34Q-8 -24 0 -4Q-7 -26 0 -46Q7 -26 0 -4Q8 -24 24 -34Q18 -8 0 6Z",
}

const bud = "M0 4C-15 -8 -17 -36 0 -66C17 -36 15 -8 0 4Z"

const bells = [
  { x: 240, y: 300, turn: 0, size: 0.94 },
  { x: 160, y: 342, turn: -15, size: 0.72 },
  { x: 320, y: 342, turn: 15, size: 0.72 },
] as const

const buds = [
  { x: 203, y: 384, turn: -7 },
  { x: 277, y: 384, turn: 7 },
] as const

const place = ({ x, y, turn, size = 1 }: { x: number; y: number; turn: number; size?: number }): string =>
  `translate(${x} ${y}) rotate(${turn}) scale(${size})`

const stems =
  "M240 300V462M160 342Q196 410 222 462M320 342Q284 410 258 462M203 384Q220 424 231 462M277 384Q260 424 249 462"

const water = [0, 1].map((row) => `M96 ${470 + row * 11}${"l8 -7l8 7".repeat(18)}`).join("")

/** Blocks of colour above and below a picture, as on the walls of tombs. */
const blocks = Array.from({ length: 18 }, (_, i) => ({
  x: 87 + i * 17,
  paint: ["fill-leaf", "fill-ochre", "fill-clay", "fill-straw"][i % 4],
}))

/** What the artist paints: the same plant, sun and water, in the style of ancient Egypt. */
export function Painting() {
  return (
    <>
      <g data-part="paint">
        {blocks.map(({ x, paint }) => (
          <Fragment key={x}>
            <rect x={x} y="102" width="17" height="13" className={paint} />
            <rect x={x} y="487" width="17" height="13" className={paint} />
          </Fragment>
        ))}
        <circle cx="240" cy="156" r="22" className="fill-clay" />
        <path d={stems} strokeWidth="7" className="fill-none stroke-leaf" />
        {buds.map((at) => (
          <path key={at.x} d={bud} transform={place(at)} className="fill-leaf" />
        ))}
        {bells.map((at) => (
          <g key={at.x} transform={place(at)}>
            <path d={bell.green} className="fill-leaf" />
            <path d={bell.rim} className="fill-ochre" />
            <path d={bell.leaves} className="fill-clay" />
          </g>
        ))}
      </g>
      <g strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" className="fill-none stroke-ink">
        <path
          data-part="ink"
          pathLength="1"
          d={`M87 102H393M87 115H393M87 487H393M87 500H393M87 102V500M393 102V500${blocks
            .slice(1)
            .map(({ x }) => `M${x} 102V115M${x} 487V500`)
            .join("")}`}
        />
        <circle data-part="ink" pathLength="1" cx="240" cy="156" r="22" />
        <circle data-part="ink" pathLength="1" cx="240" cy="156" r="28" />
        <path data-part="ink" pathLength="1" d={stems} strokeWidth="1.6" />
        {buds.map((at) => (
          <path key={at.x} data-part="ink" pathLength="1" d={bud} transform={place(at)} />
        ))}
        {bells.map((at) => (
          <g key={at.x} transform={place(at)}>
            <path data-part="ink" pathLength="1" d={bell.green + bell.rim} />
            <path data-part="ink" pathLength="1" d={bell.rays} strokeWidth="1.6" />
            <path data-part="ink" pathLength="1" d={bell.leaves} />
          </g>
        ))}
        <path data-part="ink" pathLength="1" d={water} strokeWidth="2" />
      </g>
    </>
  )
}
