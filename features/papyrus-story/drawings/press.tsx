const drops = [
  [28, 128, -90],
  [22, 300, -90],
  [30, 452, -90],
  [452, 156, 90],
  [458, 320, 90],
  [450, 470, 90],
  [150, 566, 180],
  [262, 572, 180],
  [350, 564, 180],
] as const

/** Water that the press squeezes out. */
export function Drops() {
  return drops.map(([x, y, turn]) => (
    <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path
        data-part="drop"
        d="M0 -13C7 -3 9 2 9 6A9 9 0 0 1 -9 6C-9 2 -7 -3 0 -13Z"
        strokeWidth="2.5"
        className="fill-water stroke-ink"
      />
    </g>
  ))
}

/** A wooden press, seen from above. */
export function Press() {
  return (
    <g data-part="press" strokeWidth="3" strokeLinejoin="round" className="stroke-ink">
      <rect x="40" y="50" width="400" height="500" rx="5" className="fill-ochre" />
      <path d="M140 50V550M240 50V550M340 50V550" strokeWidth="2" />
      <path
        d="M66 90V170M92 420V505M166 74V130M192 440V520M268 82V150M306 430V512M372 76V160M410 400V500"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <rect x="16" y="258" width="448" height="84" rx="8" className="fill-clay" />
      <g data-part="screw">
        <rect x="92" y="284" width="296" height="32" rx="16" className="fill-straw" />
        <circle cx="240" cy="300" r="50" className="fill-straw" />
        <circle cx="240" cy="300" r="33" className="fill-ochre" />
        <path d="M240 267V333M207 300H273" strokeWidth="2" />
      </g>
    </g>
  )
}
