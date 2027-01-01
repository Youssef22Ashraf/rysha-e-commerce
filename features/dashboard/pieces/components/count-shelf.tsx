"use client"

import { Field, Input } from "@/components/ui/field"
import { useLocale } from "@/lib/use-locale"

import { DoorForm } from "../../components/door-form"
import { Opener } from "../../components/opener"
import { dashboardText } from "../../text"
import { setStock } from "../actions"
import { piecesText } from "../text"

interface CountShelfProps {
  sizeId: string
  /** The piece and its size, for screen readers. */
  about: string
  available: number | null
}

/** Writes down how many finished pieces somebody has just counted. */
export function CountShelf({ sizeId, about, available }: CountShelfProps) {
  const locale = useLocale()
  const text = piecesText[locale]
  return (
    // Another number brings another form.
    <Opener key={available} label={text.count} about={about} size="sm">
      {(close) => (
        <DoorForm
          door={setStock}
          read={(typed) => ({ sizeId, from: available, to: typed.optionalCount("to") })}
          submit={dashboardText[locale].save}
          success={text.countSaved}
          onDone={close}
          onCancel={close}
          className="rounded-md border bg-background p-4"
        >
          {(isWrong) => (
            <Field label={text.countLabel} hint={text.countHint} isWrong={isWrong("to")}>
              {(field) => (
                <Input
                  {...field}
                  name="to"
                  inputMode="numeric"
                  autoComplete="off"
                  autoFocus
                  defaultValue={available ?? ""}
                  className="max-w-40"
                />
              )}
            </Field>
          )}
        </DoorForm>
      )}
    </Opener>
  )
}
