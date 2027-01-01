"use client"

import { Copy } from "lucide-react"
import { useState, useTransition, type FormEvent, type ReactNode } from "react"
import { toast } from "sonner"
import { encode } from "uqr"

import { Button } from "@/components/ui/button"
import { Field, Input } from "@/components/ui/field"
import { westernDigits } from "@/core/typed-number"
import { addressIn } from "@/lib/pages"
import { useLocale } from "@/lib/use-locale"

import { TypedForm } from "../../components/typed-form"
import { askSignIn, type SignInAnswer } from "../sign-in-client"
import { accountText } from "../text"
import { PasswordField } from "./password-field"

interface Secrets {
  readonly totpURI: string
  readonly backupCodes: readonly string[]
}

/** Connects the phone: first the password, then the picture and the backup codes, then the first code. */
export function TwoStepsForm({ canWait }: { canWait: boolean }) {
  const locale = useLocale()
  const text = accountText[locale]
  const [secrets, setSecrets] = useState<Secrets>()
  const [problem, setProblem] = useState<string>()
  const [isBusy, start] = useTransition()

  const send = <Answer,>(
    event: FormEvent<HTMLFormElement>,
    ask: (typed: TypedForm) => Promise<SignInAnswer<Answer>>,
    wrong: string,
    onDone: (answer: Answer) => void,
  ) => {
    event.preventDefault()
    if (isBusy) return
    const typed = new TypedForm(event.currentTarget)
    start(async () => {
      const result = await ask(typed)
      start(() => {
        if (result.ok) {
          setProblem(undefined)
          onDone(result.answer)
        } else {
          setProblem(
            { wrong, "too-often": text.tooOften, "no-connection": text.noConnection }[result.problem],
          )
        }
      })
    })
  }

  const message = (
    <p role="alert" className="font-medium text-alert empty:hidden">
      {problem}
    </p>
  )

  if (!secrets) {
    return (
      <form
        className="space-y-5"
        onSubmit={(event) =>
          send<Secrets>(
            event,
            (typed) => askSignIn("/two-factor/enable", { password: typed.text("password") }),
            text.wrongPassword,
            setSecrets,
          )
        }
      >
        <PasswordField
          label={text.confirmPassword}
          name="password"
          autoComplete="current-password"
          autoFocus
        />
        {message}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" aria-disabled={isBusy} className="aria-disabled:opacity-60">
            {text.continue}
          </Button>
          {canWait && (
            <Button asChild variant="ghost">
              <a href={addressIn(locale, "/dashboard")}>{text.later}</a>
            </Button>
          )}
        </div>
        {canWait && <p className="text-sm text-muted-foreground">{text.laterText}</p>}
      </form>
    )
  }

  const { totpURI, backupCodes } = secrets
  const key = new URL(totpURI).searchParams.get("secret") ?? ""
  return (
    <form
      className="space-y-5"
      onSubmit={(event) =>
        send(
          event,
          (typed) =>
            askSignIn("/two-factor/verify-totp", {
              code: westernDigits(typed.text("code")).replace(/\s/g, ""),
            }),
          text.wrongCode,
          () => window.location.assign(addressIn(locale, "/dashboard")),
        )
      }
    >
      <ol className="space-y-6">
        <Step number={1}>{text.installApp}</Step>
        <Step number={2}>
          {text.scan}
          <QrCode value={totpURI} label={text.scanPicture} />
          {/* Nobody can take a picture of a phone with the same phone. */}
          <a href={totpURI} className="inline-block py-2 text-link md:hidden">
            {text.openApp}
          </a>
          <p className="text-sm text-muted-foreground">
            {text.typeKey}{" "}
            <bdi dir="ltr" className="font-medium break-all text-foreground">
              {key}
            </bdi>
          </p>
        </Step>
        <Step number={3}>
          {text.writeDown}
          <ul dir="ltr" className="my-3 grid grid-cols-2 gap-x-4 rounded-md border px-4 py-3 tabular-nums">
            {backupCodes.map((code) => (
              <li key={code}>{code}</li>
            ))}
          </ul>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              navigator.clipboard.writeText(backupCodes.join("\n")).then(
                () => toast.success(text.copied),
                () => undefined,
              )
            }
          >
            <Copy aria-hidden="true" />
            {text.copyCodes}
          </Button>
        </Step>
        <Step number={4}>
          <Field label={text.typeCode}>
            {(field) => (
              <Input
                {...field}
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                dir="ltr"
                className="text-center text-xl tracking-widest"
              />
            )}
          </Field>
        </Step>
      </ol>
      {message}
      <Button type="submit" size="lg" aria-disabled={isBusy} className="w-full aria-disabled:opacity-60">
        {text.turnOn}
      </Button>
    </form>
  )
}

const Step = ({ number, children }: { number: number; children: ReactNode }) => (
  <li className="flex gap-3">
    <span aria-hidden="true" className="w-5 shrink-0 font-semibold">
      {number}.
    </span>
    <div className="min-w-0 grow">{children}</div>
  </li>
)

/** Drawn here, because the secret in it must not go to another website. Cameras need dark squares on white. */
function QrCode({ value, label }: { value: string; label: string }) {
  const { data, size } = encode(value, { border: 2 })
  const squares = data.flatMap((row, y) => row.flatMap((isDark, x) => (isDark ? `M${x} ${y}h1v1h-1z` : [])))
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="my-3 w-48 bg-white"
    >
      <path d={squares.join("")} fill="#000000" />
    </svg>
  )
}
