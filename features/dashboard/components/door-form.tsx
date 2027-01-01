"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import type { Result } from "@/core/problems"
import { useText } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

import { dashboardText } from "../text"
import { ProblemMessage } from "./problem-message"
import { TypedForm } from "./typed-form"
import { useDoor } from "./use-door"

interface DoorFormProps<Input, Answer> {
  door: (input: Input) => Promise<Result<Answer>>
  /** Turns the typed fields into what the door expects. The fields have the names that the door uses. */
  read: (typed: TypedForm, requestKey: string) => Input
  submit: string
  success?: string
  onDone?: (answer: Answer) => void
  /** Shows a second button that closes the form. */
  onCancel?: () => void
  /** What the second button says when "Cancel" could mean something else. */
  cancel?: string
  className?: string
  children: (isWrong: (field: string) => boolean) => ReactNode
}

/** A form that sends its fields through a door, marks what is wrong, and never saves the same thing twice. */
export function DoorForm<Input, Answer>({
  door,
  read,
  submit,
  success,
  onDone,
  onCancel,
  cancel,
  className,
  children,
}: DoorFormProps<Input, Answer>) {
  const text = useText(dashboardText)
  const form = useRef<HTMLFormElement>(null)
  // It stays the same when somebody tries again, and changes when something was saved.
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID())
  const { send, isBusy, failure, refuse, isWrong } = useDoor(door, {
    success,
    onDone: (answer) => {
      setRequestKey(crypto.randomUUID())
      form.current?.reset()
      onDone?.(answer)
    },
  })

  useEffect(() => {
    if (failure?.fields) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus()
  }, [failure])

  return (
    <form
      ref={form}
      noValidate
      className={cn("space-y-5", className)}
      onSubmit={(event) => {
        event.preventDefault()
        if (isBusy) return
        const typed = new TypedForm(event.currentTarget)
        const input = read(typed, requestKey)
        if (typed.wrong.length > 0) refuse(typed.wrong)
        else send(input)
      }}
    >
      {children(isWrong)}
      <ProblemMessage failure={failure} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" aria-disabled={isBusy} className={cn(isBusy && "opacity-60")}>
          {isBusy ? text.saving : submit}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            {cancel ?? text.cancel}
          </Button>
        )}
      </div>
    </form>
  )
}
