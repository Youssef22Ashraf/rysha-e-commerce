import { useId } from "react"

import { MAX_NAME_LENGTH, writeName } from "@/core/hieroglyphs"

interface NameFieldProps {
  label: string
  hint?: string
  value: string
  onChange: (name: string) => void
}

export function NameField({ label, hint, value, onChange }: NameFieldProps) {
  const id = useId()
  const unknown = [...new Set(writeName(value).unknown)]
  const note =
    unknown.length > 0 ? `There is no sign for ${unknown.join(", ")}. Use English or Arabic letters.` : hint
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
        dir="auto"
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
