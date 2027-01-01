import "server-only"

import { refresh } from "next/cache"
import { notFound, redirect, unstable_rethrow } from "next/navigation"
import type { z } from "zod"

import { can, needsFreshSignIn, type Permission } from "@/core/permissions"
import { Refusal, type Problem, type Result } from "@/core/problems"
import { getLocale } from "@/lib/get-locale"
import { addressIn } from "@/lib/pages"

import { currentVisitor, type Person } from "./auth/visitor"
import { database, type Transaction } from "./db/client"
import { runStrict, TooBusy } from "./db/strict"
import { logFailure, logRefusal } from "./log"
import { addToHistory, addToOrder, type Change, type OrderNews } from "./record"

export type { Person, Transaction }

/** What a read gets. PostgreSQL refuses every change in it. */
export interface Reader {
  readonly tx: Transaction
  readonly person: Person
}

/** What a change gets. It has to write into the history at least once. */
export interface Work {
  readonly tx: Transaction
  readonly person: Person
  readonly record: (change: Change) => Promise<void>
  readonly recordOrder: (news: OrderNews) => Promise<void>
  /** Says that the same request came twice, so there is nothing to change and nothing to record. */
  readonly nothingNew: () => void
}

const FRESH = 10 * 60 * 1000

/** Which permission each door needs. A test reads this and compares it with a list that is written by hand. */
const permissions = new WeakMap<object, Permission | "everybody">()
export const permissionOf = (door: object): Permission | "everybody" | undefined => permissions.get(door)

const no = (problem: Problem) => ({ ok: false, problem }) as const

const wrongFields = (error: z.ZodError) => [...new Set(error.issues.map(({ path }) => path.join(".")))]

function answerTo(error: unknown, name: string) {
  if (error instanceof Refusal) return no(error.problem)
  if (error instanceof TooBusy) return no("too-busy")
  return { ...no("unexpected"), reference: logFailure(name, error) }
}

interface ChangeDoor<Input extends z.ZodType, Answer> {
  /** What the log calls it. */
  readonly name: string
  readonly needs: Permission
  readonly input: Input
  readonly run: (work: Work, input: z.output<Input>) => Promise<Answer>
}

/**
 * The only way to change something in the dashboard. It checks the person, the permission and the input, in this order,
 * and then the change and its line in the history happen together or not at all.
 */
export function change<Input extends z.ZodType, Answer>({
  name,
  needs,
  input,
  run,
}: ChangeDoor<Input, Answer>) {
  // The type helps our own forms. Somebody else can send anything, so nothing is used before it is checked.
  const attempt = async (typed: z.input<Input>): Promise<Result<Answer>> => {
    try {
      const visitor = await currentVisitor()
      if (visitor.state !== "inside") return no("signed-out")
      const { person, since } = visitor
      if (!can(person.role, needs)) {
        logRefusal(name, person.id)
        return no("forbidden")
      }
      if (needsFreshSignIn(needs) && Date.now() - since.getTime() > FRESH) return no("ask-again")
      const checked = input.safeParse(typed)
      if (!checked.success) return { ...no("invalid"), fields: wrongFields(checked.error) }

      const answer = await runStrict(database(), async (tx) => {
        let lines = 0
        const work: Work = {
          tx,
          person,
          record: async (entry) => {
            lines++
            await addToHistory(tx, person.id, entry)
          },
          recordOrder: async (news) => {
            lines++
            await addToOrder(tx, person.id, news)
          },
          nothingNew: () => {
            lines++
          },
        }
        const result = await run(work, checked.data)
        if (lines === 0) throw new Error(`${name} changed something without a line in the history`)
        return result
      })
      return { ok: true, answer }
    } catch (error) {
      return answerTo(error, name)
    }
  }
  const door = async (typed: z.input<Input>): Promise<Result<Answer>> => {
    const result = await attempt(typed)
    if (result.ok) refresh()
    return result
  }
  permissions.set(door, needs)
  return door
}

type Read<Arguments extends readonly unknown[], Answer> = (
  reader: Reader,
  ...args: Arguments
) => Promise<Answer>

/** All numbers of one page come from the same moment, so they always fit together. */
const readAtOnce = <Answer>(person: Person, read: (reader: Reader) => Promise<Answer>) =>
  database().transaction((tx) => read({ tx, person }), {
    isolationLevel: "repeatable read",
    accessMode: "read only",
  })

/**
 * The message of an error can hold names of customers, so the browser and the log only get a reference. Next.js itself
 * leaves a page by throwing, and that goes on as it is.
 */
async function carefully<Answer>(name: string, work: () => Promise<Answer>): Promise<Answer> {
  try {
    return await work()
  } catch (error) {
    unstable_rethrow(error)
    throw Object.assign(new Error("This could not be read"), { digest: logFailure(name, error) })
  }
}

/**
 * The only way for a page of the dashboard to read something. Strangers go to the sign-in, and for a person without the
 * permission the page does not exist.
 */
export function read<Arguments extends readonly unknown[], Answer>(
  needs: Permission,
  run: Read<Arguments, Answer>,
) {
  const door = (...args: Arguments): Promise<Answer> =>
    carefully(`read ${needs}`, async () => {
      const visitor = await currentVisitor()
      if (visitor.state === "stranger") redirect(addressIn(await getLocale(), "/dashboard/sign-in"))
      if (visitor.state === "half") redirect(addressIn(await getLocale(), "/dashboard/two-steps"))
      const { person } = visitor
      if (!can(person.role, needs)) notFound()
      return await readAtOnce(person, (reader) => run(reader, ...args))
    })
  permissions.set(door, needs)
  return door
}

/** The same for files that people download. Who may not have the file gets undefined. */
export function readFile<Arguments extends readonly unknown[], Answer>(
  needs: Permission,
  run: Read<Arguments, Answer>,
) {
  const door = (...args: Arguments): Promise<Answer | undefined> =>
    carefully(`file ${needs}`, async () => {
      const visitor = await currentVisitor()
      if (visitor.state !== "inside" || !can(visitor.person.role, needs)) return undefined
      return await readAtOnce(visitor.person, (reader) => run(reader, ...args))
    })
  permissions.set(door, needs)
  return door
}

interface OpenDoor<Input extends z.ZodType, Ready, Answer> {
  readonly name: string
  readonly input: Input
  /** Stops strangers without a right to be here, before anything slow happens for them. */
  readonly check: (tx: Transaction, input: z.output<Input>) => Promise<void>
  /** Everything that needs time or the network. It happens outside the change, and only once. */
  readonly prepare: (input: z.output<Input>) => Promise<Ready>
  readonly run: (tx: Transaction, ready: Ready) => Promise<Answer>
}

/** For people without an account. Accepting an invitation is the only change that a stranger can make. */
export function openChange<Input extends z.ZodType, Ready, Answer>({
  name,
  input,
  check,
  prepare,
  run,
}: OpenDoor<Input, Ready, Answer>) {
  const door = async (typed: z.input<Input>): Promise<Result<Answer>> => {
    const checked = input.safeParse(typed)
    if (!checked.success) return { ...no("invalid"), fields: wrongFields(checked.error) }
    try {
      await database().transaction((tx) => check(tx, checked.data), { accessMode: "read only" })
      const ready = await prepare(checked.data)
      return { ok: true, answer: await runStrict(database(), (tx) => run(tx, ready)) }
    } catch (error) {
      return answerTo(error, name)
    }
  }
  permissions.set(door, "everybody")
  return door
}
