/** The cut stem. It has three sides, and two of them face the viewer. */
export function Stem() {
  return (
    <g data-part="stem" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" className="stroke-ink">
      <g data-part="skinLeft">
        <path d="M186 70L240 90V538L186 518Z" className="fill-leaf" />
        <path d="M203 104V500M221 124V520" strokeWidth="1.6" />
      </g>
      <g data-part="skinRight">
        <path d="M294 70L240 90V538L294 518Z" className="fill-leaf" />
        <path d="M294 70L240 90V538L294 518Z" className="fill-ink opacity-25" />
        <path d="M258 122V516M277 108V498" strokeWidth="1.6" />
      </g>
      <path data-part="stemEnd" d="M186 70H294L240 90Z" className="fill-pith" />
    </g>
  )
}
