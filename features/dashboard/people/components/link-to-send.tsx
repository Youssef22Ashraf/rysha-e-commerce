"use client"

import { Check, Copy } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, Input } from "@/components/ui/field"
import { addressIn } from "@/lib/pages"
import { useLocale } from "@/lib/use-locale"

import { peopleText } from "../text"

/** Shows a link one time. The shop itself only keeps its fingerprint. */
export function LinkToSend({ token, onDone }: { token: string; onDone: () => void }) {
  const locale = useLocale()
  const text = peopleText[locale]
  const field = useRef<HTMLInputElement>(null)
  const [isCopied, setIsCopied] = useState(false)
  // What stands after # never goes to a server, so the link does not end up in any log.
  const address = `${window.location.origin}${addressIn(locale, `/dashboard/welcome#${token}`)}`

  useEffect(() => field.current?.select(), [])

  return (
    <div className="space-y-4 rounded-lg border-2 border-ochre bg-card p-4 sm:p-5">
      <div>
        <h3>{text.linkTitle}</h3>
        <p className="mt-1 text-muted-foreground">{text.linkText}</p>
      </div>
      <Field label={text.link}>
        {(props) => (
          <Input
            {...props}
            ref={field}
            readOnly
            dir="ltr"
            value={address}
            onFocus={({ currentTarget }) => currentTarget.select()}
          />
        )}
      </Field>
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          onClick={() =>
            void navigator.clipboard.writeText(address).then(
              () => setIsCopied(true),
              // Some browsers do not allow it. The link is marked, so it can be copied by hand.
              () => field.current?.select(),
            )
          }
        >
          {isCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          <span aria-live="polite">{isCopied ? text.copied : text.copy}</span>
        </Button>
        <Button type="button" variant="ghost" onClick={onDone}>
          {text.done}
        </Button>
      </div>
    </div>
  )
}
