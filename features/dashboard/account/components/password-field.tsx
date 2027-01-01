"use client"

import { Eye, EyeOff } from "lucide-react"
import { useState, type ComponentProps, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Field, Input } from "@/components/ui/field"
import { useText } from "@/lib/use-locale"

import { accountText } from "../text"

interface PasswordFieldProps extends Omit<ComponentProps<"input">, "type"> {
  label: string
  hint?: ReactNode
  isWrong?: boolean
}

/** A long password is easier to type right when one can see it. */
export function PasswordField({ label, hint, isWrong, ...props }: PasswordFieldProps) {
  const text = useText(accountText)
  const [isShown, setIsShown] = useState(false)
  const Icon = isShown ? EyeOff : Eye
  return (
    <Field label={label} hint={hint} isWrong={isWrong}>
      {(field) => (
        <div className="relative">
          <Input
            {...field}
            {...props}
            type={isShown ? "text" : "password"}
            dir="ltr"
            required
            className="pe-12 rtl:text-right"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-pressed={isShown}
            aria-label={text.showPassword}
            className="absolute inset-y-0 end-0"
            onClick={() => setIsShown(!isShown)}
          >
            <Icon aria-hidden="true" />
          </Button>
        </div>
      )}
    </Field>
  )
}
