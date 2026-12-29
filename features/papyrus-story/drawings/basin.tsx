/** A basin of water, seen from above. */
export function Basin() {
  return (
    <g data-part="basin" strokeWidth="3" className="stroke-ink">
      <rect x="18" y="34" width="444" height="532" rx="26" className="fill-clay" />
      <rect x="38" y="54" width="404" height="492" rx="12" className="fill-water" />
    </g>
  )
}

const wave = (x: number, y: number, teeth: number): string =>
  `M${x} ${y}${Array.from({ length: teeth }, () => "l8 -8l8 8").join("")}`

/** Signs for water on top of what lies in the basin. */
export function Waves() {
  return (
    <path
      data-part="waves"
      d={[
        wave(64, 122, 5),
        wave(246, 146, 7),
        wave(116, 214, 8),
        wave(300, 256, 5),
        wave(58, 306, 6),
        wave(222, 346, 6),
        wave(92, 412, 7),
        wave(278, 448, 6),
        wave(66, 500, 4),
      ].join("")}
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
      className="fill-none stroke-leaf"
    />
  )
}
