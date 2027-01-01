import { sql, type SQLWrapper } from "drizzle-orm"
import { timestamp, uuid } from "drizzle-orm/pg-core"

export const id = () => uuid().primaryKey().defaultRandom()

/** A moment with its time zone. */
export const moment = () => timestamp({ withTimezone: true })

/**
 * The database accepts only the words of a list from core/. This is the one place that writes values into SQL itself,
 * because the rule of a table cannot have parameters.
 */
export function oneOf(column: SQLWrapper, values: readonly string[]) {
  if (!values.every((value) => /^[\w-]+$/.test(value))) throw new Error("Only plain words can be in a rule")
  return sql`${column} in (${sql.raw(values.map((value) => `'${value}'`).join(", "))})`
}
