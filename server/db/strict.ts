import "server-only"

import type { Database, Transaction } from "./client"

/** 40001: two people changed the same thing. 40P01: each of them waited for the other. */
function hasMet(error: unknown): boolean {
  if (!(error instanceof Error)) return false
  const reason: unknown = error.cause ?? error
  return reason instanceof Error && "code" in reason && (reason.code === "40001" || reason.code === "40P01")
}

/** Everything in the shop was busy, also after many tries. */
export class TooBusy extends Error {}

/**
 * Runs the work as if nobody else were in the shop. When two people meet, PostgreSQL stops one of them, and the work
 * starts again from the beginning. So the work only talks to the database: an email in here could be sent twice.
 */
export async function runStrict<T>(
  database: Database,
  work: (tx: Transaction) => Promise<T>,
  tries = 10,
): Promise<T> {
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      return await database.transaction(work, { isolationLevel: "serializable" })
    } catch (error) {
      if (!hasMet(error)) throw error
    }
    const wait = Math.random() * 10 * attempt
    await new Promise((done) => setTimeout(done, wait))
  }
  throw new TooBusy()
}
