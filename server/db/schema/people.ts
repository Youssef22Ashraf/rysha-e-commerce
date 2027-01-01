import { sql } from "drizzle-orm"
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"

import { roles } from "@/core/permissions"

import { id, moment, oneOf } from "../columns"

/** Everybody who works in the dashboard. People are never deleted, only switched off, so the history stays true. */
export const person = pgTable(
  "person",
  {
    id: id(),
    name: text().notNull(),
    email: text().notNull().unique(),
    emailVerified: boolean().notNull().default(false),
    image: text(),
    twoFactorEnabled: boolean().notNull().default(false),
    role: text({ enum: roles }).notNull(),
    active: boolean().notNull().default(true),
    createdAt: moment().notNull().defaultNow(),
    updatedAt: moment().notNull().defaultNow(),
  },
  (table) => [
    check("person_name", sql`char_length(${table.name}) between 1 and 80`),
    check("person_email", sql`${table.email} = lower(${table.email})`),
    check("person_role", oneOf(table.role, roles)),
  ],
)

/* The next five tables belong to Better Auth, which reads and writes them by itself. */

export const session = pgTable(
  "session",
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => person.id, { onDelete: "cascade" }),
    token: text().notNull().unique(),
    expiresAt: moment().notNull(),
    /** Ours: when the code of the phone was right. Empty when the person has no second step. */
    secondFactorAt: moment(),
    ipAddress: text(),
    userAgent: text(),
    createdAt: moment().notNull().defaultNow(),
    updatedAt: moment().notNull().defaultNow(),
  },
  (table) => [index("session_by_user").on(table.userId)],
)

export const account = pgTable("account", {
  id: id(),
  userId: uuid()
    .notNull()
    .unique()
    .references(() => person.id, { onDelete: "cascade" }),
  accountId: text().notNull(),
  providerId: text().notNull(),
  /** Never the password itself, only what is left after scrypt. */
  password: text(),
  accessToken: text(),
  refreshToken: text(),
  idToken: text(),
  scope: text(),
  accessTokenExpiresAt: moment(),
  refreshTokenExpiresAt: moment(),
  createdAt: moment().notNull().defaultNow(),
  updatedAt: moment().notNull().defaultNow(),
})

export const twoFactor = pgTable("two_factor", {
  id: id(),
  userId: uuid()
    .notNull()
    .unique()
    .references(() => person.id, { onDelete: "cascade" }),
  secret: text().notNull(),
  backupCodes: text().notNull(),
  verified: boolean().default(true),
  failedVerificationCount: integer().default(0),
  lockedUntil: moment(),
})

export const verification = pgTable(
  "verification",
  {
    id: id(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: moment().notNull(),
    createdAt: moment().notNull().defaultNow(),
    updatedAt: moment().notNull().defaultNow(),
  },
  (table) => [index("verification_by_identifier").on(table.identifier)],
)

export const rateLimit = pgTable("rate_limit", {
  id: id(),
  key: text().notNull().unique(),
  count: integer().notNull(),
  lastRequest: bigint({ mode: "number" }).notNull(),
})

/** A link that works once: to join, or to choose a new password. Only a fingerprint of the link is stored. */
export const invitation = pgTable(
  "invitation",
  {
    id: id(),
    purpose: text({ enum: ["join", "reset"] }).notNull(),
    tokenHash: text().notNull().unique(),
    /** Only to join. */
    email: text(),
    role: text({ enum: roles }),
    /** Only to choose a new password. */
    personId: uuid().references(() => person.id),
    /** Empty when it was made on the computer of the developer. */
    createdBy: uuid().references(() => person.id),
    createdAt: moment().notNull().defaultNow(),
    expiresAt: moment().notNull(),
    usedAt: moment(),
  },
  (table) => [
    check("invitation_purpose", oneOf(table.purpose, ["join", "reset"])),
    check("invitation_token", sql`${table.tokenHash} ~ '^[0-9a-f]{64}$'`),
    check("invitation_email", sql`${table.email} = lower(${table.email})`),
    check("invitation_role", oneOf(table.role, roles)),
    check("invitation_expires", sql`${table.expiresAt} > ${table.createdAt}`),
    check(
      "invitation_fields",
      sql`case ${table.purpose} when 'join' then num_nulls(${table.email}, ${table.role}) = 0 and ${table.personId} is null else ${table.personId} is not null and num_nonnulls(${table.email}, ${table.role}) = 0 end`,
    ),
    uniqueIndex("one_open_invitation_to_join")
      .on(table.email)
      .where(sql`${table.usedAt} is null`),
    uniqueIndex("one_open_invitation_to_reset")
      .on(table.personId)
      .where(sql`${table.usedAt} is null`),
  ],
)

const sources = ["dashboard", "sign-in", "script"] as const

/** Who changed what. It only grows: nobody can change or delete a line, and it never holds details of customers. */
export const auditLog = pgTable(
  "audit_log",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    at: moment().notNull().defaultNow(),
    source: text({ enum: sources }).notNull(),
    actorId: uuid().references(() => person.id),
    action: text().notNull(),
    subjectId: uuid(),
    /** What the thing is called, so the history can be read without opening it. */
    subject: text(),
    before: jsonb(),
    after: jsonb(),
  },
  (table) => [
    check("audit_log_source", oneOf(table.source, sources)),
    check("audit_log_actor", sql`${table.source} <> 'dashboard' or ${table.actorId} is not null`),
    index("audit_log_by_subject").on(table.subjectId),
  ],
)
