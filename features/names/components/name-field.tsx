import { useId } from "react"

import { MAX_NAME_LENGTH, writeName } from "@/core/hieroglyphs"
import { comma } from "@/core/locale"
import { useLocale } from "@/lib/use-locale"

import { nameText } from "../text"

interface NameFieldProps {
  label: string
  hint?: string
  value: string
  onChange: (name: string) => void
}

export function NameField({ label, hint, value, onChange }: NameFieldProps) {
  const id = useId()
  const locale = useLocale()
  const unknown = [...new Set(writeName(value).unknown)]
  const note = unknown.length > 0 ? nameText[locale].noSignFor(unknown.join(comma[locale])) : hint
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name="name"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={MAX_NAME_LENGTH}
        // An empty field follows the page, and a name follows its own letters.
        dir={value ? "auto" : undefined}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={`${id}-note`}
        className="h-12 w-full rounded-md border bg-card px-4 text-lg"
      />
      <p id={`${id}-note`} aria-live="polite" className="mt-2 text-sm text-muted-foreground empty:mt-0">
        {note}
      </p>
    </div>
  )
}
