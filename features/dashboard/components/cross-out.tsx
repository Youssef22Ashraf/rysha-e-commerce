"use client"

import { Button } from "@/components/ui/button"
import type { Result } from "@/core/problems"
import { useText } from "@/lib/use-locale"

import { dashboardText } from "../text"
import { Opener } from "./opener"
import { ProblemMessage } from "./problem-message"
import { useDoor } from "./use-door"

interface CrossOutProps {
  door: (input: { id: string }) => Promise<Result<unknown>>
  id: string
  /** The amount, for screen readers: every row has the same button. */
  about: string
  question: string
}

/** For money that was typed in by mistake. It stays in the list with a line through it, as in a paper book. */
export function CrossOut({ door, id, about, question }: CrossOutProps) {
  const text = useText(dashboardText)
  const { send, isBusy, failure } = useDoor(door, { success: text.nowCrossedOut })
  return (
    <Opener label={text.crossOut} about={about} variant="ghost" size="sm">
      {(close) => (
        <div className="mt-2 flex flex-col gap-3 rounded-md border bg-background p-4">
          <p>{question}</p>
          <ProblemMessage failure={failure} />
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-disabled={isBusy}
              onClick={() => !isBusy && send({ id })}
            >
              {text.crossOut}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={close}>
              {text.cancel}
            </Button>
          </div>
        </div>
      )}
    </Opener>
  )
}
