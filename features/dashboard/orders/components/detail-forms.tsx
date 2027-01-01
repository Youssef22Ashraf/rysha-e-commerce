"use client"

import { Field, Input, Textarea } from "@/components/ui/field"
import type { Day } from "@/core/period"
import { useLocale } from "@/lib/use-locale"

import { DoorForm } from "../../components/door-form"
import { Opener } from "../../components/opener"
import { dashboardText } from "../../text"
import { addNote, changeDetails } from "../actions"
import { newOrderText, orderText } from "../text"

interface Contact {
  readonly name: string
  readonly phone: string | null
  readonly address: string | null
  readonly note: string | null
}

interface ChangeDetailsProps {
  id: string
  /** The last change that this page shows. The details are only saved when nobody changed them since. */
  seen: string
  contact: Contact
  dueOn: Day | null
}

export function ChangeDetails({ id, seen, contact, dueOn }: ChangeDetailsProps) {
  const locale = useLocale()
  const text = orderText[locale]
  const { optional, save } = dashboardText[locale]
  return (
    <Opener label={text.change}>
      {(close) => (
        <DoorForm
          door={changeDetails}
          read={(typed) => ({
            id,
            seen,
            name: typed.text("name"),
            phone: typed.text("phone"),
            address: typed.text("address"),
            note: typed.text("note"),
            dueOn: typed.day("dueOn"),
          })}
          submit={save}
          success={text.detailsSaved}
          onDone={close}
          onCancel={close}
        >
          {(isWrong) => (
            <div className="space-y-4">
              <Field label={newOrderText[locale].name} isWrong={isWrong("name")}>
                {(field) => (
                  <Input
                    {...field}
                    name="name"
                    required
                    maxLength={80}
                    defaultValue={contact.name}
                    autoFocus
                  />
                )}
              </Field>
              <Field
                label={text.phone}
                note={optional}
                hint={newOrderText[locale].phoneHint}
                isWrong={isWrong("phone")}
              >
                {(field) => (
                  <Input
                    {...field}
                    name="phone"
                    type="tel"
                    dir="ltr"
                    className="rtl:text-right"
                    defaultValue={contact.phone ?? ""}
                  />
                )}
              </Field>
              <Field label={text.address} note={optional} isWrong={isWrong("address")}>
                {(field) => (
                  <Textarea {...field} name="address" maxLength={300} defaultValue={contact.address ?? ""} />
                )}
              </Field>
              <Field label={text.note} note={optional} isWrong={isWrong("note")}>
                {(field) => (
                  <Textarea {...field} name="note" maxLength={500} defaultValue={contact.note ?? ""} />
                )}
              </Field>
              <Field label={text.due} note={optional} isWrong={isWrong("dueOn")}>
                {(field) => <Input {...field} name="dueOn" type="date" defaultValue={dueOn ?? ""} />}
              </Field>
            </div>
          )}
        </DoorForm>
      )}
    </Opener>
  )
}

export function AddNote({ id }: { id: string }) {
  const locale = useLocale()
  const text = orderText[locale]
  return (
    <Opener label={text.addNote}>
      {(close) => (
        <DoorForm
          door={addNote}
          read={(typed) => ({ id, note: typed.text("note") })}
          submit={dashboardText[locale].save}
          success={text.noteSaved}
          onDone={close}
          onCancel={close}
        >
          {(isWrong) => (
            <Field label={text.noteLabel} isWrong={isWrong("note")}>
              {(field) => <Textarea {...field} name="note" required maxLength={500} autoFocus />}
            </Field>
          )}
        </DoorForm>
      )}
    </Opener>
  )
}
