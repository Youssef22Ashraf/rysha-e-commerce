import "server-only"

import { randomBytes } from "node:crypto"

/** The part of an error from PostgreSQL that says what was wrong, without the values, which can be names and phones. */
function databaseDetails(error: unknown) {
  const reason: unknown = error instanceof Error ? (error.cause ?? error) : undefined
  if (!(reason instanceof Error)) return {}
  return {
    code: "code" in reason ? reason.code : undefined,
    constraint: "constraint" in reason ? reason.constraint : undefined,
  }
}

const write = (entry: Record<string, unknown>) => {
  console.error(JSON.stringify({ at: new Date().toISOString(), ...entry }))
}

/**
 * Writes an unexpected error into the log of the server, and gives the short reference that the person sees. The message
 * of the error is left out, because messages of database errors contain what people typed.
 */
export function logFailure(place: string, error: unknown): string {
  const reference = randomBytes(4).toString("hex")
  const isError = error instanceof Error
  write({
    problem: "unexpected",
    place,
    reference,
    name: isError ? error.name : typeof error,
    ...databaseDetails(error),
    stack: isError ? error.stack?.split("\n").filter((line) => line.startsWith("    at ")) : undefined,
  })
  return reference
}

export const logRefusal = (place: string, personId: string): void => {
  write({ problem: "forbidden", place, personId })
}
