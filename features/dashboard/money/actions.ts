"use server"

import { z } from "zod"

import { expenseKinds } from "@/core/order"
import { optionalLine } from "@/core/plain-text"
import * as shared from "@/features/dashboard/inputs"
import { change } from "@/server/gate"
import * as money from "@/server/money"

export const addExpense = change({
  name: "expense.new",
  needs: "money.spend",
  input: z.strictObject({
    requestKey: shared.requestKey,
    spentOn: shared.pastDay,
    kind: z.enum(expenseKinds),
    amount: shared.amount,
    currency: shared.currency,
    note: optionalLine(200),
  }),
  run: money.addExpense,
})

export const undoExpense = change({
  name: "expense.undo",
  needs: "money.spend",
  input: z.strictObject({ id: shared.id }),
  run: money.undoExpense,
})
