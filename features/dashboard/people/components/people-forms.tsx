"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, Input, Select } from "@/components/ui/field"
import { roles, type Role } from "@/core/permissions"
import { useLocale } from "@/lib/use-locale"

import { ButtonWords } from "../../components/button-words"
import { DoorForm } from "../../components/door-form"
import { Opener } from "../../components/opener"
import { ProblemMessage } from "../../components/problem-message"
import { useDoor } from "../../components/use-door"
import { dashboardText, roleNames } from "../../text"
import { changeRole, invite, makeResetLink, setActive } from "../actions"
import { peopleText } from "../text"
import { LinkToSend } from "./link-to-send"

interface RoleFieldProps {
  defaultValue: Role
  isWrong: boolean
}

/** The roles with what each of them may do. */
function RoleField({ defaultValue, isWrong }: RoleFieldProps) {
  const locale = useLocale()
  const [role, setRole] = useState(defaultValue)
  return (
    <Field label={peopleText[locale].role} hint={roleNames[locale][role].rights} isWrong={isWrong}>
      {(field) => (
        <Select
          {...field}
          name="role"
          value={role}
          onChange={({ currentTarget: { value } }) =>
            setRole(roles.find((known) => known === value) ?? defaultValue)
          }
        >
          {roles.map((one) => (
            <option key={one} value={one}>
              {roleNames[locale][one].name}
            </option>
          ))}
        </Select>
      )}
    </Field>
  )
}

export function Invite() {
  const text = peopleText[useLocale()]
  const [token, setToken] = useState<string>()
  return (
    <Opener label={text.invite} variant="primary">
      {(close) =>
        token ? (
          <LinkToSend
            token={token}
            onDone={() => {
              setToken(undefined)
              close()
            }}
          />
        ) : (
          <DoorForm
            door={invite}
            read={(typed) => ({ email: typed.text("email"), role: typed.choice<Role>("role") })}
            submit={text.makeLink}
            onDone={(answer) => setToken(answer.token)}
            onCancel={close}
            className="rounded-lg border bg-card p-4 sm:p-5"
          >
            {(isWrong) => (
              <>
                <div>
                  <h2>{text.invite}</h2>
                  <p className="mt-1 text-muted-foreground">{text.inviteText}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={text.email} isWrong={isWrong("email")}>
                    {(field) => (
                      <Input
                        {...field}
                        name="email"
                        type="email"
                        autoComplete="off"
                        required
                        autoFocus
                        dir="ltr"
                        className="rtl:text-right"
                      />
                    )}
                  </Field>
                  <RoleField defaultValue="staff" isWrong={isWrong("role")} />
                </div>
              </>
            )}
          </DoorForm>
        )
      }
    </Opener>
  )
}

/** A question with a button that gives a link. */
function LinkButton<Input>({
  door,
  input,
  label,
  about,
  question,
}: {
  door: (input: Input) => ReturnType<typeof invite>
  input: Input
  label: string
  about: string
  question: string
}) {
  const locale = useLocale()
  const text = peopleText[locale]
  const words = dashboardText[locale]
  const [token, setToken] = useState<string>()
  const { send, isBusy, failure } = useDoor(door, { onDone: (answer) => setToken(answer.token) })
  return (
    <Opener label={label} about={about} size="sm">
      {(close) =>
        token ? (
          <LinkToSend
            token={token}
            onDone={() => {
              setToken(undefined)
              close()
            }}
          />
        ) : (
          <div className="flex flex-col gap-3 rounded-md border bg-background p-4">
            <p className="max-w-prose">{question}</p>
            <ProblemMessage failure={failure} />
            <div className="flex flex-wrap gap-3">
              <Button type="button" size="sm" aria-disabled={isBusy} onClick={() => !isBusy && send(input)}>
                {text.makeLink}
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={close}>
                {words.cancel}
              </Button>
            </div>
          </div>
        )
      }
    </Opener>
  )
}

/** For an invitation that was lost or is too old. The link before it stops working. */
export function InviteAgain({ email, role }: { email: string; role: Role }) {
  const text = peopleText[useLocale()]
  return (
    <LinkButton
      door={invite}
      input={{ email, role }}
      label={text.newLink}
      about={email}
      question={`${text.inviteText} ${text.oldLink}`}
    />
  )
}

interface PersonActionsProps {
  person: { readonly id: string; readonly name: string; readonly role: Role; readonly active: boolean }
}

/** What an owner can change about somebody else. */
export function PersonActions({ person: { id, name, role, active } }: PersonActionsProps) {
  const locale = useLocale()
  const text = peopleText[locale]
  const words = dashboardText[locale]
  const { send, isBusy, failure } = useDoor(setActive, {
    success: active ? text.switchedOff : text.switchedOn,
  })
  if (!active) {
    return (
      <div className="flex flex-col items-start gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-disabled={isBusy}
          onClick={() => !isBusy && send({ id, active: true })}
        >
          <ButtonWords label={text.switchOn} about={name} />
        </Button>
        <ProblemMessage failure={failure} />
      </div>
    )
  }
  return (
    <div className="flex flex-wrap gap-3">
      <Opener label={text.changeRole} about={name} size="sm">
        {(close) => (
          <DoorForm
            door={changeRole}
            read={(typed) => ({ id, from: role, to: typed.choice<Role>("role") })}
            submit={words.save}
            success={text.roleSaved}
            onDone={close}
            onCancel={close}
            className="max-w-lg rounded-md border bg-background p-4"
          >
            {(isWrong) => <RoleField defaultValue={role} isWrong={isWrong("to")} />}
          </DoorForm>
        )}
      </Opener>
      <LinkButton
        door={makeResetLink}
        input={{ id }}
        label={text.newPassword}
        about={name}
        question={text.newPasswordText(name)}
      />
      <Opener label={text.switchOff} about={name} size="sm" variant="ghost">
        {(close) => (
          <div className="flex flex-col gap-3 rounded-md border bg-background p-4">
            <p className="max-w-prose">{text.switchOffText(name)}</p>
            <ProblemMessage failure={failure} />
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                size="sm"
                aria-disabled={isBusy}
                onClick={() => !isBusy && send({ id, active: false })}
              >
                {text.switchOff}
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={close}>
                {words.cancel}
              </Button>
            </div>
          </div>
        )}
      </Opener>
    </div>
  )
}
