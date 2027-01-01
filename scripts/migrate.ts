import { pathToFileURL } from "node:url"

import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import { Client } from "pg"

/** Brings the tables of a database up to date. All new migrations happen together or not at all. */
export async function migrateDatabase(address: string): Promise<void> {
  const client = new Client(address)
  await client.connect()
  try {
    await migrate(drizzle(client), { migrationsFolder: "server/db/migrations" })
  } finally {
    await client.end()
  }
}

/** `pnpm db:migrate` does it for the database in DATABASE_OWNER_URL. */
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const address = process.env.DATABASE_OWNER_URL
  if (!address) throw new Error("DATABASE_OWNER_URL is missing")
  await migrateDatabase(address)
  console.log("The tables are up to date.")
}
