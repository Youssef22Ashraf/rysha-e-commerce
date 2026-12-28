import { signShapes, type SignName } from "./sign-shapes"

export interface PlacedSign {
  readonly name: SignName
  readonly x: number
  readonly y: number
  readonly scale: number
}

interface Box {
  readonly width: number
  readonly height: number
}

const GAP = 52
const LARGEST_SCALE = 0.31

type Row = readonly SignName[]

const rowWidth = (row: Row): number =>
  row.reduce((total, name) => total + signShapes[name].width, GAP * (row.length - 1))

const rowHeight = (row: Row): number => Math.max(...row.map((name) => signShapes[name].height))

const totalHeight = (rows: readonly Row[]): number =>
  rows.reduce((total, row) => total + rowHeight(row), GAP * (rows.length - 1))

const fittingScale = (rows: readonly Row[], box: Box): number =>
  Math.min(LARGEST_SCALE, box.width / Math.max(...rows.map(rowWidth)), box.height / totalHeight(rows))

/** Narrow signs share a row, as scribes did to save space. */
function pairNarrowSigns(names: readonly SignName[]): readonly Row[] {
  const widest = Math.max(...names.map((name) => signShapes[name].width))
  const rows: SignName[][] = []
  for (const name of names) {
    const last = rows.at(-1)
    if (last?.length === 1 && rowWidth([...last, name]) <= widest) last.push(name)
    else rows.push([name])
  }
  return rows
}

/** Places the signs under each other in the middle of a box, as large as they fit. */
export function placeSigns(names: readonly SignName[], box: Box): readonly PlacedSign[] {
  if (names.length === 0) return []

  const oneByOne = names.map((name) => [name])
  const inPairs = pairNarrowSigns(names)
  const rows = fittingScale(inPairs, box) > fittingScale(oneByOne, box) ? inPairs : oneByOne
  const scale = fittingScale(rows, box)

  let top = (box.height - totalHeight(rows) * scale) / 2
  return rows.flatMap((row) => {
    let left = (box.width - rowWidth(row) * scale) / 2
    const placed = row.map((name) => {
      const { width, height } = signShapes[name]
      const sign = { name, x: left, y: top + ((rowHeight(row) - height) * scale) / 2, scale }
      left += (width + GAP) * scale
      return sign
    })
    top += (rowHeight(row) + GAP) * scale
    return placed
  })
}
