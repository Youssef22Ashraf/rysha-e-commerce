"use client"

import { Field, Input, Select } from "@/components/ui/field"
import { expenseKinds, type ExpenseKind } from "@/core/order"
import type { Day } from "@/core/period"
import { useLocale } from "@/lib/use-locale"

import { DoorForm } from "../../components/door-form"
import { Opener } from "../../components/opener"
import { currencies, type ShopCurrency } from "../../filters"
import { dashboardText, expenseNames } from "../../text"
import { addExpense } from "../actions"
import { moneyText } from "../text"

export function AddExpense({ today, currency }: { today: Day; currency: ShopCurrency }) {
  const locale = useLocale()
  const text = moneyText[locale]
  const words = dashboardText[locale]
  return (
    <Opener label={text.add} variant="primary">
      {(close) => (
        <DoorForm
          door={addExpense}
          read={(typed, requestKey) => ({
            requestKey,
            spentOn: typed.text("spentOn"),
            kind: typed.choice<ExpenseKind>("kind"),
            amount: typed.price("amount"),
            currency: typed.choice<ShopCurrency>("currency"),
            note: typed.text("note"),
          })}
          submit={text.save}
          success={text.saved}
          onDone={close}
          onCancel={close}
          className="rounded-lg border bg-card p-4 sm:p-5"
        >
          {(isWrong) => (
            <>
              <div>
                <h2>{text.add}</h2>
                <p className="mt-1 text-muted-foreground">{text.addText}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Field label={text.kind} isWrong={isWrong("kind")} className="max-lg:col-span-2">
                  {(field) => (
                    <Select {...field} name="kind" autoFocus>
                      {expenseKinds.map((kind) => (
                        <option key={kind} value={kind}>
                          {expenseNames[locale][kind]}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label={text.amount} isWrong={isWrong("amount")}>
                  {(field) => (
                    <Input {...field} name="amount" inputMode="decimal" autoComplete="off" required />
                  )}
                </Field>
                <Field label={text.currency} isWrong={isWrong("currency")}>
                  {(field) => (
                    <Select {...field} name="currency" defaultValue={currency}>
                      {currencies.map((one) => (
                        <option key={one} value={one}>
                          {words.currency[one]}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label={text.spentOn} isWrong={isWrong("spentOn")} className="max-lg:col-span-2">
                  {(field) => (
                    <Input {...field} name="spentOn" type="date" max={today} required defaultValue={today} />
                  )}
                </Field>
                <Field
                  label={text.note}
                  note={words.optional}
                  hint={text.noteHint}
                  isWrong={isWrong("note")}
                  className="col-span-2 lg:col-span-4"
                >
                  {(field) => <Input {...field} name="note" maxLength={200} autoComplete="off" />}
                </Field>
              </div>
            </>
          )}
        </DoorForm>
      )}
    </Opener>
  )
}
