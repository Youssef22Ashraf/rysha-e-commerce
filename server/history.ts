import "server-only"

import { desc, eq } from "drizzle-orm"

import { auditLog, person } from "./db/schema"
import type { Reader } from "./gate"

export const LINES_PER_PAGE = 50

export async function listHistory({ tx }: Reader, page: number) {
  const lines = await tx
    .select({
      id: auditLog.id,
      at: auditLog.at,
      who: person.name,
      action: auditLog.action,
      subject: auditLog.subject,
      before: auditLog.before,
      after: auditLog.after,
    })
    .from(auditLog)
    .leftJoin(person, eq(person.id, auditLog.actorId))
    .orderBy(desc(auditLog.id))
    .limit(LINES_PER_PAGE + 1)
    .offset((page - 1) * LINES_PER_PAGE)
  return { lines: lines.slice(0, LINES_PER_PAGE), hasMore: lines.length > LINES_PER_PAGE }
}
