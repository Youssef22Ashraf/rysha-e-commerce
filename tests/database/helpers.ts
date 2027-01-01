import { randomUUID } from "node:crypto"
import { Client } from "pg"

import type { Role } from "@/core/permissions"
import type { Person, Visitor } from "@/server/auth/visitor"

/** The role that owns the tables. The shop itself never has it. */
export async function connect(): Promise<Client> {
  const client = new Client(process.env.DATABASE_OWNER_URL)
  await client.connect()
  return client
}

export async function emptyEverything(client: Client): Promise<void> {
  // The history refuses to be emptied, so the trigger sleeps for a moment.
  await client.query(`
    ALTER TABLE audit_log DISABLE TRIGGER audit_log_only_grows;
    TRUNCATE person, session, account, two_factor, verification, rate_limit, invitation, audit_log, category, piece,
      piece_size, orders, order_contact, order_line, order_event, payment, expense CASCADE;
    ALTER TABLE audit_log ENABLE TRIGGER audit_log_only_grows;
  `)
}

export const signedIn: { visitor: Visitor } = { visitor: { state: "stranger" } }

/** Puts a person into the database, and lets the next doors see this person. */
export async function enterAs(client: Client, role: Role, name: string = role): Promise<Person> {
  const email = `${name.toLowerCase()}@example.com`
  const { rows } = await client.query<{ id: string }>(
    "INSERT INTO person (name, email, role) VALUES ($1, $2, $3) RETURNING id",
    [name, email, role],
  )
  const person = { id: rows[0]?.id ?? "", name, email, role, hasTwoSteps: true }
  signedIn.visitor = { state: "inside", person, sessionId: randomUUID(), since: new Date() }
  return person
}

export interface TestPiece {
  readonly categoryId: string
  readonly pieceId: string
  readonly sizeId: string
}

export async function addPiece(
  client: Client,
  { slug = "lotus", category = "pharaonic", available = null as number | null, price = 500_00 } = {},
): Promise<TestPiece> {
  await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE")
  const made = await client.query<{ category: string; piece: string; size: string }>(
    `WITH c AS (
       INSERT INTO category (slug, name_en, name_ar, colour) VALUES ($2, $2, 'فئة', 1)
       ON CONFLICT (slug) DO UPDATE SET active = true RETURNING id
     ), p AS (
       INSERT INTO piece (slug, category_id, name_en, name_ar, takes_name) SELECT $1, id, $1, 'قطعة', true FROM c RETURNING id, category_id
     )
     INSERT INTO piece_size (piece_id, width_cm, height_cm, price_egp, available)
     SELECT id, 30, 40, $3, $4 FROM p
     RETURNING id AS size, piece_id AS piece, (SELECT category_id FROM p) AS category`,
    [slug, category, price, available],
  )
  await client.query("COMMIT")
  const [row] = made.rows
  if (!row) throw new Error("No piece")
  return { categoryId: row.category, pieceId: row.piece, sizeId: row.size }
}

/** A complete order as the form sends it. */
export const newOrder = (sizeId: string, changes: Record<string, unknown> = {}) => ({
  requestKey: randomUUID(),
  channel: "instagram" as const,
  currency: "EGP" as const,
  country: "EG",
  region: "GZ" as const,
  placedOn: "2026-12-20",
  dueOn: null,
  step: "new" as const,
  contact: { name: "Sara", phone: "0100 123 4567", address: "", note: "" },
  lines: [
    {
      kind: "piece" as const,
      sizeId,
      papyrus: "natural" as const,
      cartoucheName: "",
      quantity: 1,
      unitPrice: 500_00,
    },
  ],
  deliveryFee: 60_00,
  takesStock: true,
  paid: null,
  ...changes,
})
