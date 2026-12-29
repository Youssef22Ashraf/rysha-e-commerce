import { signShapes, type SignName } from "./sign-shapes"

export interface PlacedSign {
  readonly name: SignName
  readonly x: number
  readonly y: number
  readonly scale: number
}

/** The space inside a cartouche. Its top and bottom are half circles. */
export interface Loop {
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

/** How wide the loop is at a distance from its nearest end. */
export function widthAt({ width }: Loop, distance: number): number {
  const radius = width / 2
  const toCentre = Math.max(radius - distance, 0)
  return 2 * Math.sqrt(Math.max(radius ** 2 - toCentre ** 2, 0))
}

function fits(rows: readonly Row[], loop: Loop, scale: number): boolean {
  let top = (loop.height - totalHeight(rows) * scale) / 2
  return rows.every((row) => {
    const bottom = top + rowHeight(row) * scale
    const nearestEnd = Math.min(top, loop.height - bottom)
    top = bottom + GAP * scale
    return rowWidth(row) * scale <= widthAt(loop, nearestEnd)
  })
}

function fittingScale(rows: readonly Row[], loop: Loop): number {
  let scale = LARGEST_SCALE
  while (!fits(rows, loop, scale)) scale *= 0.98
  return scale
}

/** Puts as many signs in a row as a width allows. */
function fillRows(names: Row, width: number): readonly Row[] {
  const rows: SignName[][] = []
  for (const name of names) {
    const last = rows.at(-1)
    if (last && rowWidth([...last, name]) <= width) last.push(name)
    else rows.push([name])
  }
  return rows
}

/** The width of every row that these signs can form, from narrow to wide. */
const possibleWidths = (names: Row): readonly number[] =>
  names
    .flatMap((_, start) => names.slice(start).map((_, i) => rowWidth(names.slice(start, start + i + 1))))
    .sort((a, b) => a - b)

/** Signs stand under each other. When it makes them larger, they share rows, as scribes did to save space. */
function arrange(names: Row, loop: Loop): { rows: readonly Row[]; scale: number } {
  const oneByOne: readonly Row[] = names.map((name) => [name])
  return [oneByOne, ...possibleWidths(names).map((width) => fillRows(names, width))]
    .map((rows) => ({ rows, scale: fittingScale(rows, loop) }))
    .reduce((best, next) => (next.scale > best.scale ? next : best))
}

/** Places the signs in the middle of the loop, as large as they fit. */
export function placeSigns(names: readonly SignName[], loop: Loop): readonly PlacedSign[] {
  if (names.length === 0) return []

  const { rows, scale } = arrange(names, loop)
  let top = (loop.height - totalHeight(rows) * scale) / 2
  return rows.flatMap((row) => {
    let left = (loop.width - rowWidth(row) * scale) / 2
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
