"use client"

import { Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, Input } from "@/components/ui/field"
import { isLost, movesFrom, openSteps, type OrderStep } from "@/core/order"
import { useLocale } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

import { DoorForm } from "../../components/door-form"
import { Opener } from "../../components/opener"
import { ProblemMessage } from "../../components/problem-message"
import { useDoor } from "../../components/use-door"
import { dashboardText, stepNames } from "../../text"
import { moveOrder } from "../actions"
import { orderText } from "../text"

const way = [...openSteps, "delivered"] as const

/** The way of the order as a row of cartouches. The ones behind it are ticked. */
export function OrderWay({ step }: { step: OrderStep }) {
  const locale = useLocale()
  const place = way.findIndex((one) => one === step)
  return (
    <ol aria-label={orderText[locale].way} className="isolate grid grid-cols-6">
      {way.map((one, index) => {
        const isDone = index < place || step === "delivered"
        const isHere = index === place
        return (
          <li key={one} aria-current={isHere ? "step" : undefined} className="relative min-w-0 text-center">
            {index > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute end-1/2 top-4 -z-10 w-full border-t-2",
                  index <= place ? "border-ochre" : "border-border",
                )}
              />
            )}
            <span
              className={cn(
                "relative mx-auto flex h-8 w-11 items-center justify-center rounded-full border-2 bg-card text-sm font-semibold after:absolute after:inset-y-0 after:end-0 after:w-1 after:bg-current/0",
                index <= place ? "border-ochre after:bg-ochre" : "border-border text-muted-foreground",
                isHere && !isDone && "bg-ochre text-black",
              )}
            >
              {isDone ? <Check aria-hidden="true" className="size-4" /> : index + 1}
            </span>
            <span
              className={cn(
                "mt-1.5 block px-0.5 text-sm",
                isHere ? "font-medium max-sm:-mx-6" : "text-muted-foreground max-sm:sr-only",
              )}
            >
              {stepNames[locale][one]}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

interface OrderMovesProps {
  order: { readonly id: string; readonly step: OrderStep; readonly hasShelfPieces: boolean }
}

/** The buttons that bring the order to its next step, or end it. */
export function OrderMoves({ order: { id, step, hasShelfPieces } }: OrderMovesProps) {
  const locale = useLocale()
  const text = orderText[locale]
  const { next, back } = movesFrom(step)
  const { send, isBusy, failure } = useDoor(moveOrder, { success: text.stepSaved })
  const go = (to: OrderStep) => send({ id, from: step, to, reason: "", courier: "", trackingNumber: "" })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start gap-3">
        {next.map((to, index) => {
          const label = to === "new" ? stepNames[locale].new : text.forward[to]
          if (to === "sent" || isLost(to)) {
            return (
              // Another step brings another form.
              <Opener
                key={`${step}-${to}`}
                label={label}
                variant={index === 0 ? "primary" : isLost(to) ? "ghost" : "outline"}
              >
                {(close) => (
                  <DoorForm
                    door={moveOrder}
                    read={(typed) => ({
                      id,
                      from: step,
                      to,
                      reason: typed.text("reason"),
                      courier: typed.text("courier"),
                      trackingNumber: typed.text("trackingNumber"),
                    })}
                    submit={label}
                    success={text.stepSaved}
                    onDone={close}
                    onCancel={close}
                    // Two buttons with the word "cancel" would be a riddle.
                    cancel={isLost(to) ? text.goBack : undefined}
                    className="max-w-xl rounded-md border bg-background p-4"
                  >
                    {(isWrong) =>
                      isLost(to) ? (
                        <Field
                          label={text.reason}
                          hint={[text.reasonHint, hasShelfPieces && text.shelfNote, text.isFinal]
                            .filter(Boolean)
                            .join(" ")}
                          isWrong={isWrong("reason")}
                        >
                          {(field) => <Input {...field} name="reason" required maxLength={200} autoFocus />}
                        </Field>
                      ) : (
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field
                            label={text.courier}
                            note={dashboardText[locale].optional}
                            isWrong={isWrong("courier")}
                          >
                            {(field) => <Input {...field} name="courier" maxLength={60} autoFocus />}
                          </Field>
                          <Field
                            label={text.tracking}
                            note={dashboardText[locale].optional}
                            isWrong={isWrong("trackingNumber")}
                          >
                            {(field) => <Input {...field} name="trackingNumber" maxLength={60} />}
                          </Field>
                        </div>
                      )
                    }
                  </DoorForm>
                )}
              </Opener>
            )
          }
          return (
            <Button
              key={to}
              type="button"
              variant={index === 0 ? "primary" : "outline"}
              aria-disabled={isBusy}
              className={cn(isBusy && "opacity-60")}
              onClick={() => !isBusy && go(to)}
            >
              {label}
            </Button>
          )
        })}
        {back && (
          <Button
            type="button"
            variant="ghost"
            aria-disabled={isBusy}
            className="text-muted-foreground"
            onClick={() => !isBusy && go(back)}
          >
            {text.stepBack(stepNames[locale][back])}
          </Button>
        )}
      </div>
      <ProblemMessage failure={failure} />
    </div>
  )
}
