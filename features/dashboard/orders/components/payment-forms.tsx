"use client"

import { Field, Input, Select } from "@/components/ui/field"
import { paymentMethods, type PaymentMethod } from "@/core/order"
import type { Day } from "@/core/period"
import { priceForField } from "@/core/typed-number"
import { useLocale } from "@/lib/use-locale"

import { DoorForm } from "../../components/door-form"
import { Opener } from "../../components/opener"
import { dashboardText, methodNames } from "../../text"
import { addPayment } from "../actions"
import { orderText } from "../text"

interface PaymentFormsProps {
  orderId: string
  /** What the customer still has to pay, and what was paid until now. */
  open: number
  paid: number
  isLost: boolean
  today: Day
}

/** Money in and money back. The fields already hold the amount that is usual. */
export function PaymentForms({ orderId, open, paid, isLost, today }: PaymentFormsProps) {
  const locale = useLocale()
  const text = orderText[locale]
  const kinds = [
    ...(open > 0 && !isLost ? [{ kind: "in", label: text.addPayment, usual: open } as const] : []),
    ...(paid > 0 ? [{ kind: "back", label: text.giveBack, usual: isLost ? paid : undefined } as const] : []),
  ]
  if (kinds.length === 0) return null
  return (
    <div className="mt-4 flex flex-wrap gap-3">
      {kinds.map(({ kind, label, usual }, index) => (
        <Opener
          key={`${kind}-${usual ?? paid}`}
          label={label}
          variant={index === 0 && (kind === "in" || isLost) ? "outline" : "ghost"}
        >
          {(close) => (
            <DoorForm
              door={addPayment}
              read={(typed, requestKey) => ({
                requestKey,
                orderId,
                kind,
                amount: typed.price("amount"),
                method: typed.choice<PaymentMethod>("method"),
                paidOn: typed.text("paidOn"),
                reference: typed.text("reference"),
              })}
              submit={text.savePayment}
              success={text.paymentSaved}
              onDone={close}
              onCancel={close}
              className="rounded-md border bg-background p-4"
            >
              {(isWrong) => (
                <>
                  <p className="font-medium">{label}</p>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label={text.amount} isWrong={isWrong("amount")}>
                      {(field) => (
                        <Input
                          {...field}
                          name="amount"
                          inputMode="decimal"
                          autoComplete="off"
                          required
                          autoFocus
                          dir="ltr"
                          className="rtl:text-right"
                          defaultValue={usual === undefined ? "" : priceForField(usual)}
                        />
                      )}
                    </Field>
                    <Field label={text.method} isWrong={isWrong("method")}>
                      {(field) => (
                        <Select {...field} name="method" defaultValue="instapay">
                          {paymentMethods.map((method) => (
                            <option key={method} value={method}>
                              {methodNames[locale][method]}
                            </option>
                          ))}
                        </Select>
                      )}
                    </Field>
                    <Field label={text.day} isWrong={isWrong("paidOn")}>
                      {(field) => (
                        <Input {...field} name="paidOn" type="date" required defaultValue={today} />
                      )}
                    </Field>
                  </div>
                  <Field
                    label={text.reference}
                    note={dashboardText[locale].optional}
                    hint={text.referenceHint}
                    isWrong={isWrong("reference")}
                  >
                    {(field) => (
                      <Input
                        {...field}
                        name="reference"
                        maxLength={60}
                        autoComplete="off"
                        dir="ltr"
                        className="rtl:text-right"
                      />
                    )}
                  </Field>
                </>
              )}
            </DoorForm>
          )}
        </Opener>
      ))}
    </div>
  )
}
