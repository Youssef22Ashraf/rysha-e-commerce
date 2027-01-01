"use client"

import { CircleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useLocale, usePage } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

import { leave } from "../account/sign-in-client"
import { dashboardText, problemText } from "../text"
import type { Failure } from "./use-door"

/** Says what went wrong and what to do about it. Screen readers read it at once. */
export function ProblemMessage({ failure, className }: { failure: Failure | undefined; className?: string }) {
  const locale = useLocale()
  const page = usePage()
  const text = dashboardText[locale]
  return (
    <div role="alert" className={cn(failure ? className : "hidden")}>
      {failure && (
        <div className="flex gap-3 rounded-md border border-alert bg-card px-4 py-3">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-alert" />
          <div className="space-y-2">
            <p>{problemText[locale][failure.problem]}</p>
            {failure.reference && (
              <p className="text-sm text-muted-foreground">
                {text.reference} <bdi className="font-medium">{failure.reference}</bdi>
              </p>
            )}
            {(failure.problem === "signed-out" || failure.problem === "ask-again") && (
              <Button type="button" variant="outline" size="sm" onClick={() => leave(locale, page)}>
                {text.signInAgain}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
