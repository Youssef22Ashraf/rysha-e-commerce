/*
 * `pnpm db:owner you@example.com` lets the first owner in, or an owner who lost the phone. It prints a link that works
 * once, for two days. Only somebody with the files of this computer can run it.
 */
import { Client } from "pg"

import { copyCatalog } from "./catalog"

const { database } = await import("@/server/db/client")
const { runStrict } = await import("@/server/db/strict")
const { makeOwnerLink } = await import("@/server/people")

const email = process.argv[2]?.trim().toLowerCase()
if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  throw new Error("Write the email address of the owner behind the command.")
}

const client = new Client(process.env.DATABASE_OWNER_URL)
await client.connect()
try {
  const pieces = await copyCatalog(client)
  if (pieces > 0) console.log(`Copied ${pieces} pieces from the website, without prices.`)
} finally {
  await client.end()
}

const { token } = await runStrict(database(), (tx) => makeOwnerLink(tx, email))
await database().$client.end()
console.log(`${process.env.BETTER_AUTH_URL}/dashboard/welcome#${token}`)
