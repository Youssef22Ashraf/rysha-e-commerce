"use server"

import { z } from "zod"

import { RESET_LINK, roles } from "@/core/permissions"
import { lineOfText } from "@/core/plain-text"
import * as shared from "@/features/dashboard/inputs"
import { change, openChange } from "@/server/gate"
import * as people from "@/server/people"

const email = z
  .string()
  .max(200)
  .transform((typed) => typed.trim().toLowerCase())
  .pipe(z.email())

export const invite = change({
  name: "person.invite",
  needs: "people.manage",
  input: z.strictObject({ email, role: z.enum(roles) }),
  run: people.invite,
})

export const makeResetLink = change({
  name: "person.reset-link",
  needs: "people.manage",
  input: z.strictObject({ id: shared.id }),
  run: people.makeResetLink,
})

export const changeRole = change({
  name: "person.role",
  needs: "people.manage",
  input: z.strictObject({ id: shared.id, from: z.enum(roles), to: z.enum(roles) }),
  run: people.changeRole,
})

export const setActive = change({
  name: "person.active",
  needs: "people.manage",
  input: z.strictObject({ id: shared.id, active: z.boolean() }),
  run: people.setActive,
})

/** The only door for people without an account. */
export const acceptInvitation = openChange({
  name: "person.accept",
  input: z
    .strictObject({
      token: z.string().max(100),
      name: lineOfText(80).nullable(),
      password: z.string().max(128),
    })
    // Somebody who only needs a new password already has a name.
    .refine(({ token, name }) => name !== null || token.startsWith(RESET_LINK), { path: ["name"] }),
  check: people.checkLink,
  prepare: people.prepareAcceptance,
  run: people.accept,
})
