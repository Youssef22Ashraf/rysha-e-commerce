"use client"

import { useState, useTransition, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Field, Input } from "@/components/ui/field"
import { westernDigits } from "@/core/typed-number"
import { addressIn, type DashboardPage } from "@/lib/pages"
import { useLocale } from "@/lib/use-locale"

import { TypedForm } from "../../components/typed-form"
import { askSignIn } from "../sign-in-client"
import { accountText } from "../text"
import { PasswordField } from "./password-field"

type Step = "password" | "code" | "backup"

/** First the password, then the code of the phone for everybody who has set it up. */
export function SignInForm({ next }: { next: DashboardPage }) {
  const locale = useLocale()
  const text = accountText[locale]
  const [step, setStep] = useState<Step>("password")
  const [problem, setProblem] = useState<string>()
  const [isBusy, start] = useTransition()

  const goTo = (other: Step) => {
    setProblem(undefined)
    setStep(other)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isBusy) return
    const typed = new TypedForm(event.currentTarget)
    const code = westernDigits(typed.text("code")).replace(/\s/g, "")
    start(async () => {
      const result =
        step === "password"
          ? await askSignIn<{ twoFactorRedirect?: boolean }>("/sign-in/email", {
              email: typed.text("email").trim().toLowerCase(),
              password: typed.text("password"),
            })
          : step === "code"
            ? await askSignIn<{ twoFactorRedirect?: boolean }>("/two-factor/verify-totp", { code })
            : await askSignIn<{ twoFactorRedirect?: boolean }>("/two-factor/verify-backup-code", { code })
      if (!result.ok) {
        const wrong = { password: text.wrongPassword, code: text.wrongCode, backup: text.wrongBackup }[step]
        start(() => {
          setProblem(
            { wrong, "too-often": text.tooOften, "no-connection": text.noConnection }[result.problem],
          )
        })
      } else if (result.answer.twoFactorRedirect) {
        start(() => goTo("code"))
      } else {
        // A new page, so nothing that a stranger saw stays in the memory of the browser.
        window.location.assign(addressIn(locale, next))
        await new Promise(() => undefined)
      }
    })
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {step === "password" ? (
        <>
          <Field label={text.email}>
            {(field) => (
              <Input
                {...field}
                name="email"
                type="email"
                autoComplete="username"
                required
                autoFocus
                dir="ltr"
                className="rtl:text-right"
              />
            )}
          </Field>
          <PasswordField label={text.password} name="password" autoComplete="current-password" />
        </>
      ) : (
        <Field
          // A new field for each step, so it is empty and has the focus.
          key={step}
          label={step === "code" ? text.code : text.backupCode}
          hint={step === "code" ? text.codeHint : text.backupHint}
        >
          {(field) => (
            <Input
              {...field}
              name="code"
              autoComplete="one-time-code"
              inputMode={step === "code" ? "numeric" : "text"}
              required
              autoFocus
              dir="ltr"
              className="text-center text-xl tracking-widest"
            />
          )}
        </Field>
      )}
      <p role="alert" className="font-medium text-alert empty:hidden">
        {problem}
      </p>
      <Button type="submit" size="lg" aria-disabled={isBusy} className="w-full aria-disabled:opacity-60">
        {step === "password" ? text.signIn : text.continue}
      </Button>
      {step === "password" ? (
        <p className="text-sm text-muted-foreground">{text.forgotten}</p>
      ) : (
        <div className="flex flex-wrap justify-between gap-x-4">
          <button
            type="button"
            className="py-2 text-link"
            onClick={() => goTo(step === "code" ? "backup" : "code")}
          >
            {step === "code" ? text.useBackup : text.useCode}
          </button>
          <button type="button" className="py-2 text-link" onClick={() => goTo("password")}>
            {text.startAgain}
          </button>
        </div>
      )}
    </form>
  )
}
