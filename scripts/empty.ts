import type { Client } from "pg"

/** Empties every table of a shop that is only for tests or only an example. The real shop is never emptied. */
export async function emptyEverything(owner: Client): Promise<void> {
  const { rows } = await owner.query<{ name: string }>("SELECT current_database() AS name")
  if (!/^shop_(test|example|browser)$/.test(rows[0]?.name ?? ""))
    throw new Error("This shop is not for tests")
  // The history refuses to be emptied, so the trigger sleeps for a moment.
  await owner.query(`
    ALTER TABLE audit_log DISABLE TRIGGER audit_log_only_grows;
    TRUNCATE person, session, account, two_factor, verification, rate_limit, invitation, audit_log, category, piece,
      piece_size, orders, order_contact, order_line, order_event, payment, expense CASCADE;
    ALTER TABLE audit_log ENABLE TRIGGER audit_log_only_grows;
  `)
}
