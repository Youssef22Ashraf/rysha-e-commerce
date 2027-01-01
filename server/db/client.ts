import "server-only"

import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import { once } from "@/lib/once"

import { env } from "../env"
import { logFailure } from "../log"
import * as schema from "./schema"

/** Only the gate and the sign-in use this. Everything else gets its handle from the gate. */
export const database = once(() => {
  const pool = new Pool({
    connectionString: env().DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 10_000,
  })
  // The database closes connections that rest for a long time. Without this line, that would stop the whole server.
  pool.on("error", (error) => {
    logFailure("database connection", error)
  })
  return drizzle(pool, { schema, casing: "snake_case" })
})

export type Database = ReturnType<typeof database>

/** One piece of work that happens completely or not at all. */
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0]
