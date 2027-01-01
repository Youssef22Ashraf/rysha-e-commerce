import { useId, type ComponentProps, type ReactNode } from "react"

import { cn } from "@/lib/utils"

const control =
  "w-full min-w-0 rounded-md border border-foreground/40 bg-background px-3 text-base hover:border-foreground aria-invalid:border-alert aria-invalid:border-2 disabled:opacity-60"

export const Input = ({ className, ...props }: ComponentProps<"input">) => (
  <input className={cn(control, "h-11", className)} {...props} />
)

export const Textarea = ({ className, ...props }: ComponentProps<"textarea">) => (
  <textarea className={cn(control, "min-h-20 py-2", className)} {...props} />
)

export const Select = ({ className, ...props }: ComponentProps<"select">) => (
  <select className={cn(control, "h-11 cursor-pointer pe-2", className)} {...props} />
)

interface FieldProps {
  label: string
  /** Says what to type, or what went wrong. */
  hint?: ReactNode
  /** Written after the label, such as "optional". */
  note?: string
  isWrong?: boolean
  className?: string
  children: (props: {
    id: string
    "aria-describedby": string | undefined
    "aria-invalid": true | undefined
  }) => ReactNode
}

/** A label with its field, and a line of help that screen readers read out together with it. */
export function Field({ label, hint, note, isWrong, className, children }: FieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {note && <span className="font-normal text-muted-foreground"> ({note})</span>}
      </label>
      {children({
        id,
        "aria-describedby": hint ? hintId : undefined,
        "aria-invalid": isWrong || undefined,
      })}
      {hint && (
        <p id={hintId} className={cn("text-sm", isWrong ? "text-alert" : "text-muted-foreground")}>
          {hint}
        </p>
      )}
    </div>
  )
}

interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  label: ReactNode
}

export const Checkbox = ({ label, className, ...props }: CheckboxProps) => (
  <label className={cn("flex min-h-11 cursor-pointer items-center gap-3", className)}>
    <input type="checkbox" className="size-5 shrink-0 accent-primary" {...props} />
    <span>{label}</span>
  </label>
)
