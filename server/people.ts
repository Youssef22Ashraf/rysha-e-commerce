import "server-only"

import { createHash, randomBytes } from "node:crypto"
import { hashPassword } from "better-auth/crypto"
import { and, asc, eq, gt, isNull, ne, or, sql } from "drizzle-orm"

import { RESET_LINK, type Role } from "@/core/permissions"
import { Refusal } from "@/core/problems"

import { MIN_PASSWORD } from "./auth/auth"
import { account, auditLog, invitation, person, session, twoFactor } from "./db/schema"
import type { Reader, Transaction, Work } from "./gate"
import { onlyOne } from "./only-one"

const TWO_DAYS = 48 * 60 * 60 * 1000

const hashOf = (token: string) => createHash("sha256").update(token).digest("hex")

export async function listPeople({ tx }: Reader) {
  const people = await tx
    .select({
      id: person.id,
      name: person.name,
      email: person.email,
      role: person.role,
      active: person.active,
      hasTwoSteps: person.twoFactorEnabled,
      lastSignIn: sql`max(${session.createdAt})`.mapWith((value: string | null) =>
        value === null ? null : new Date(value),
      ),
    })
    .from(person)
    .leftJoin(session, eq(session.userId, person.id))
    .groupBy(person.id)
    .orderBy(asc(person.createdAt))
  const invitations = await tx
    .select({
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      expiresAt: invitation.expiresAt,
    })
    .from(invitation)
    .where(
      and(eq(invitation.purpose, "join"), isNull(invitation.usedAt), gt(invitation.expiresAt, sql`now()`)),
    )
    .orderBy(asc(invitation.createdAt))
  return { people, invitations }
}

/** Makes a link that works once. Only its fingerprint is stored, so nobody can read the link in the database. */
async function makeLink(
  tx: Transaction,
  details:
    | { readonly purpose: "join"; readonly email: string; readonly role: Role }
    | { readonly purpose: "reset"; readonly personId: string },
  createdBy: string | null,
) {
  const isSame =
    details.purpose === "join"
      ? eq(invitation.email, details.email)
      : eq(invitation.personId, details.personId)
  await tx
    .delete(invitation)
    .where(and(isSame, isNull(invitation.usedAt)))
    .returning({ id: invitation.id })
  // The page behind the link only asks new people for their name, so it has to know what the link is for.
  const token = `${details.purpose === "reset" ? RESET_LINK : ""}${randomBytes(32).toString("base64url")}`
  const [made] = await tx
    .insert(invitation)
    .values({
      ...details,
      tokenHash: hashOf(token),
      createdBy,
      expiresAt: new Date(Date.now() + TWO_DAYS),
    })
    .returning({ id: invitation.id })
  if (!made) throw new Error("The invitation was not stored")
  return { id: made.id, token }
}

export async function invite({ tx, person: me, record }: Work, input: { email: string; role: Role }) {
  const [known] = await tx.select({ id: person.id }).from(person).where(eq(person.email, input.email))
  if (known) throw new Refusal("email-taken")
  const { id, token } = await makeLink(tx, { purpose: "join", ...input }, me.id)
  await record({ action: "person.invite", id, subject: input.email, after: { role: input.role } })
  return { token }
}

/** Lets somebody choose a new password and a new second step. Until the link is used, nothing changes. */
export async function makeResetLink({ tx, person: me, record }: Work, input: { id: string }) {
  const rows = await tx
    .select({ id: person.id, name: person.name })
    .from(person)
    .where(and(eq(person.id, input.id), eq(person.active, true)))
  const { id, name } = onlyOne(rows)
  const { token } = await makeLink(tx, { purpose: "reset", personId: id }, me.id)
  await record({ action: "person.reset-link", id, subject: name })
  return { token }
}

/** Open links stop working when the person who made them, or the person they are for, changes. */
async function cancelLinks(tx: Transaction, personId: string) {
  await tx
    .delete(invitation)
    .where(
      and(
        isNull(invitation.usedAt),
        or(eq(invitation.createdBy, personId), eq(invitation.personId, personId)),
      ),
    )
    .returning({ id: invitation.id })
}

async function refuseLastOwner(tx: Transaction, personId: string) {
  const [other] = await tx
    .select({ id: person.id })
    .from(person)
    .where(and(eq(person.role, "owner"), eq(person.active, true), ne(person.id, personId)))
    .limit(1)
  if (!other) throw new Refusal("last-owner")
}

export async function changeRole(
  { tx, person: me, record }: Work,
  { id, from, to }: { id: string; from: Role; to: Role },
) {
  if (id === me.id) throw new Refusal("not-yourself")
  if (from === "owner") await refuseLastOwner(tx, id)
  const rows = await tx
    .update(person)
    .set({ role: to, updatedAt: new Date() })
    .where(and(eq(person.id, id), eq(person.role, from)))
    .returning({ name: person.name })
  const { name } = onlyOne(rows)
  await cancelLinks(tx, id)
  await record({ action: "person.role", id, subject: name, before: { role: from }, after: { role: to } })
}

/** Somebody who is switched off is out at once, on every device. */
export async function setActive(
  { tx, person: me, record }: Work,
  { id, active }: { id: string; active: boolean },
) {
  if (id === me.id) throw new Refusal("not-yourself")
  const [now] = await tx.select({ role: person.role }).from(person).where(eq(person.id, id))
  if (!active && now?.role === "owner") await refuseLastOwner(tx, id)
  const rows = await tx
    .update(person)
    .set({ active, updatedAt: new Date() })
    .where(and(eq(person.id, id), eq(person.active, !active)))
    .returning({ name: person.name })
  const { name } = onlyOne(rows)
  if (!active) {
    await cancelLinks(tx, id)
    await tx.delete(session).where(eq(session.userId, id)).returning({ id: session.id })
  }
  await record({ action: active ? "person.on" : "person.off", id, subject: name })
}

/**
 * Asks a public list whether a password was stolen from another website before. It only sends the first five letters of
 * a fingerprint, which thousands of passwords share. When the list does not answer, the password is accepted.
 */
async function wasStolen(password: string): Promise<boolean> {
  const fingerprint = createHash("sha1").update(password).digest("hex").toUpperCase()
  const list = await fetch(`https://api.pwnedpasswords.com/range/${fingerprint.slice(0, 5)}`, {
    headers: { "Add-Padding": "true" },
    signal: AbortSignal.timeout(3_000),
  }).then(
    (response) => (response.ok ? response.text() : ""),
    () => "",
  )
  return list.split("\r\n").some((line) => {
    const [rest, count] = line.split(":")
    return rest === fingerprint.slice(5) && count !== "0"
  })
}

export interface Acceptance {
  readonly token: string
  /** Null for somebody who only needs a new password. */
  readonly name: string | null
  readonly password: string
}

/** The link still works. The update below decides it again. */
const isOpenLink = (tokenHash: string) =>
  and(eq(invitation.tokenHash, tokenHash), isNull(invitation.usedAt), gt(invitation.expiresAt, sql`now()`))

/** Without a link, nobody can make the server calculate or ask the list of stolen passwords. */
export async function checkLink(tx: Transaction, { token }: Acceptance): Promise<void> {
  const [link] = await tx
    .select({ id: invitation.id })
    .from(invitation)
    .where(isOpenLink(hashOf(token)))
  if (!link) throw new Refusal("link-invalid")
}

/** Everything slow happens before the change begins. */
export async function prepareAcceptance({ token, name, password }: Acceptance) {
  if (password.length < MIN_PASSWORD) throw new Refusal("password-short")
  if (await wasStolen(password)) throw new Refusal("password-leaked")
  return { tokenHash: hashOf(token), name, passwordHash: await hashPassword(password) }
}

/** Uses a link: a new person joins, or a known person gets a new password and sets up the second step again. */
export async function accept(
  tx: Transaction,
  { tokenHash, name, passwordHash }: Awaited<ReturnType<typeof prepareAcceptance>>,
) {
  const [link] = await tx
    .update(invitation)
    .set({ usedAt: sql`now()` })
    .where(isOpenLink(tokenHash))
    .returning({
      purpose: invitation.purpose,
      email: invitation.email,
      role: invitation.role,
      personId: invitation.personId,
    })
  if (!link) throw new Refusal("link-invalid")

  if (link.purpose === "join") {
    if (name === null) throw new Refusal("link-invalid")
    if (link.email === null || link.role === null) throw new Error("The invitation is incomplete")
    const [joined] = await tx
      .insert(person)
      .values({ name, email: link.email, role: link.role, emailVerified: true })
      .onConflictDoNothing({ target: person.email })
      .returning({ id: person.id })
    if (!joined) throw new Refusal("email-taken")
    await tx
      .insert(account)
      .values({ userId: joined.id, accountId: joined.id, providerId: "credential", password: passwordHash })
    await tx.insert(auditLog).values({
      source: "sign-in",
      actorId: joined.id,
      action: "person.joined",
      subjectId: joined.id,
      subject: name,
      after: { role: link.role },
    })
    return { email: link.email }
  }

  if (link.personId === null) throw new Error("The link is incomplete")
  const { personId } = link
  const rows = await tx
    .update(person)
    .set({ twoFactorEnabled: false, updatedAt: new Date() })
    .where(and(eq(person.id, personId), eq(person.active, true)))
    .returning({ email: person.email, name: person.name })
  const [known] = rows
  if (!known) throw new Refusal("link-invalid")
  onlyOne(
    await tx
      .update(account)
      .set({ password: passwordHash, updatedAt: new Date() })
      .where(eq(account.userId, personId))
      .returning({ id: account.id }),
  )
  await tx.delete(twoFactor).where(eq(twoFactor.userId, personId)).returning({ id: twoFactor.id })
  await tx.delete(session).where(eq(session.userId, personId)).returning({ id: session.id })
  await tx.insert(auditLog).values({
    source: "sign-in",
    actorId: personId,
    action: "person.new-password",
    subjectId: personId,
    subject: known.name,
  })
  return { email: known.email }
}

/** For the script that lets the first owner in, or an owner who lost the phone. */
export async function makeOwnerLink(tx: Transaction, email: string) {
  const [known] = await tx
    .select({ id: person.id, role: person.role, active: person.active })
    .from(person)
    .where(eq(person.email, email))
  if (known && (known.role !== "owner" || !known.active))
    throw new Error("This person is not an active owner")
  return known
    ? await makeLink(tx, { purpose: "reset", personId: known.id }, null)
    : await makeLink(tx, { purpose: "join", email, role: "owner" }, null)
}
