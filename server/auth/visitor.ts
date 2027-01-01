import "server-only"

import { headers } from "next/headers"
import { cache } from "react"

import type { Role } from "@/core/permissions"

import { hasDashboard, needsTwoSteps } from "../env"
import { auth } from "./auth"

export interface Person {
  readonly id: string
  readonly name: string
  readonly email: string
  readonly role: Role
  readonly hasTwoSteps: boolean
}

export type Visitor =
  | { readonly state: "stranger" }
  /** Knows the password, and has not set up the second step yet. */
  | { readonly state: "half"; readonly person: Person }
  | {
      readonly state: "inside"
      readonly person: Person
      readonly sessionId: string
      /** When the person proved who they are. */
      readonly since: Date
    }

/** Who is looking at this page. Asked once for each request, and always from the database. */
export const currentVisitor = cache(async (): Promise<Visitor> => {
  if (!hasDashboard()) return { state: "stranger" }
  const found = await auth().api.getSession({ headers: await headers() })
  if (!found?.user.active) return { state: "stranger" }
  const { user, session } = found
  const person: Person = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    hasTwoSteps: user.twoFactorEnabled ?? false,
  }
  if (!session.secondFactorAt && (person.hasTwoSteps || needsTwoSteps())) return { state: "half", person }
  return {
    state: "inside",
    person,
    sessionId: session.id,
    since: session.secondFactorAt ?? session.createdAt,
  }
})
