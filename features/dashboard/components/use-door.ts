"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import type { Problem, Result } from "@/core/problems"
import { useText } from "@/lib/use-locale"

import { problemText } from "../text"

export interface Failure {
  readonly problem: Problem | "no-connection"
  readonly fields?: readonly string[]
  readonly reference?: string
}

type Door<Input, Answer> = (input: Input) => Promise<Result<Answer>>

interface Options<Answer> {
  /** A short message at the bottom of the page. */
  readonly success?: string
  readonly onDone?: (answer: Answer) => void
}

/** Sends something through a door of the server, and knows what to show while it waits and when it fails. */
export function useDoor<Input, Answer>(door: Door<Input, Answer>, { success, onDone }: Options<Answer> = {}) {
  const router = useRouter()
  const problems = useText(problemText)
  const [isBusy, start] = useTransition()
  const [failure, setFailure] = useState<Failure>()

  const send = (input: Input) =>
    start(async () => {
      const result = await door(input).catch(() => ({ ok: false, problem: "no-connection" }) as const)
      // After `await`, React only keeps the updates of a transition together inside another one.
      start(() => {
        if (result.ok) {
          setFailure(undefined)
          if (success) toast.success(success)
          onDone?.(result.answer)
          return
        }
        setFailure(result)
        // The page shows something old, so it asks for the new state. The form can disappear with it, and its message
        // as well, so this one stands at the bottom of the page too.
        if (result.problem === "changed-meanwhile" || result.problem === "not-found") {
          toast.error(problems[result.problem])
          router.refresh()
        }
      })
    })

  return {
    send,
    isBusy,
    failure,
    /** For fields that the browser already knows are wrong. */
    refuse: (fields: readonly string[]) => setFailure({ problem: "invalid", fields }),
    isWrong: (field: string) => failure?.fields?.includes(field) ?? false,
  }
}
