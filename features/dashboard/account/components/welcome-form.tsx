"use client"

import { useState, useSyncExternalStore } from "react"

import { Field, Input } from "@/components/ui/field"
import { Button } from "@/components/ui/button"
import { RESET_LINK } from "@/core/permissions"
import { addressIn } from "@/lib/pages"
import { useHydrated } from "@/lib/use-hydrated"
import { useLocale } from "@/lib/use-locale"

import { DoorForm } from "../../components/door-form"
import { acceptInvitation } from "../../people/actions"
import { askSignIn } from "../sign-in-client"
import { accountText } from "../text"
import { PasswordField } from "./password-field"

/** What stands behind the # of the address. Browsers never send it to a server, so it is in no log. */
const useToken = () =>
  useSyncExternalStore(
    (onChange) => {
      window.addEventListener("hashchange", onChange)
      return () => window.removeEventListener("hashchange", onChange)
    },
    () => window.location.hash.slice(1),
    () => "",
  )

/**
 * Opens with the link of an invitation. The person chooses a name and a password, and is inside. Somebody who lost the
 * password or the phone only chooses a new password.
 */
export function WelcomeForm() {
  const locale = useLocale()
  const text = accountText[locale]
  const token = useToken()
  const isReady = useHydrated()
  const isNew = !token.startsWith(RESET_LINK)
  const [password, setPassword] = useState("")
  const [isSignedOut, setIsSignedOut] = useState(false)

  if (isReady && !token) return <p>{text.linkMissing}</p>
  if (isSignedOut) {
    return (
      <div className="space-y-5">
        <p>{text.nowSignIn}</p>
        <Button asChild size="lg" className="w-full">
          <a href={addressIn(locale, "/dashboard/sign-in")}>{text.signIn}</a>
        </Button>
      </div>
    )
  }

  const enter = async ({ email }: { email: string }) => {
    // The link is used up, so it leaves the address and the history of the browser.
    const target = addressIn(locale, "/dashboard/two-steps")
    const result = await askSignIn("/sign-in/email", { email, password })
    if (result.ok) window.location.replace(target)
    else setIsSignedOut(true)
  }

  return (
    <DoorForm
      door={acceptInvitation}
      read={(typed) => ({
        token,
        name: isNew ? typed.text("name") : null,
        password: typed.text("password"),
      })}
      submit={isNew ? text.createAccount : text.savePassword}
      onDone={enter}
    >
      {(isWrong) => (
        <>
          {isNew && (
            <Field label={text.yourName} hint={text.nameHint} isWrong={isWrong("name")}>
              {(field) => (
                <Input {...field} name="name" autoComplete="name" required maxLength={80} autoFocus />
              )}
            </Field>
          )}
          <PasswordField
            label={isNew ? text.choosePassword : text.newPassword}
            hint={text.passwordHint}
            isWrong={isWrong("password")}
            name="password"
            autoComplete="new-password"
            maxLength={128}
            onChange={({ currentTarget }) => setPassword(currentTarget.value)}
          />
        </>
      )}
    </DoorForm>
  )
}
