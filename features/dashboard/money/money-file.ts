import type { Locale } from "@/core/locale"

import { fileAnswer, inFile, noFile } from "../file-answer"
import type { Choices } from "../filters"
import { dashboardText, expenseNames, methodNames } from "../text"
import { getMoneyFile } from "./queries"
import { moneyText } from "./text"

/** Every movement of money in the chosen time. Money that went out has a minus, so the column can be added up. */
export async function moneyFile(choices: Choices, locale: Locale): Promise<Response> {
  const data = await getMoneyFile(choices)
  if (!data) return noFile(locale)
  const text = moneyText[locale].file
  const { yes, no } = dashboardText[locale]
  const names = { ...methodNames[locale], ...expenseNames[locale] }
  return fileAnswer("money", [
    [
      text.day,
      text.type,
      text.what,
      text.amount,
      text.currency,
      text.note,
      text.order,
      text.customer,
      text.crossedOut,
    ],
    ...data.entries.map(({ day, type, what, amount, note, orderNumber, customer, isUndone }) => [
      day,
      text.types[type],
      names[what],
      inFile(type === "in" ? amount : -amount),
      data.filter.currency,
      note,
      orderNumber,
      customer,
      isUndone ? yes : no,
    ]),
  ])
}
