import "server-only"

import { Refusal } from "@/core/problems"

/**
 * A change that finds its row by what the person saw on the screen changes exactly one row. None means that somebody
 * else was faster, and then everything goes back.
 */
export function onlyOne<Row>(rows: readonly Row[]): Row {
  const [row, ...others] = rows
  if (others.length > 0) throw new Error("Changed more than one row")
  if (row === undefined) throw new Refusal("changed-meanwhile")
  return row
}

/** A row that the page asked for by its id or its number. */
export function found<Row>(rows: readonly Row[]): Row {
  const [row] = rows
  if (row === undefined) throw new Refusal("not-found")
  return row
}
