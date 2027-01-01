import type { Locale } from "@/core/locale"

import { fileAnswer, noFile } from "../file-answer"
import type { Choices } from "../filters"
import { expenseNames, methodNames } from "../text"
import { getMoneyFile } from "./queries"
import { moneyText } from "./text"

/**
 * Every movement of money in the chosen time. Money that went out has a minus, and what was crossed out has a column of
 * its own, so the column of the amounts adds up to what the page shows.
 */
export async function moneyFile(choices: Choices, locale: Locale): Promise<Response> {
  const data = await getMoneyFile(choices)
  if (!data) return noFile(locale)
  const { title, file: text } = moneyText[locale]
  const names = { ...methodNames[locale], ...expenseNames[locale] }
  return fileAnswer({
    name: "money",
    title,
    locale,
    head: [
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
    rows: data.entries.map(({ day, type, what, amount, note, orderNumber, customer, isUndone }) => {
      const signed = { amount: type === "in" ? amount : -amount }
      return [
        { day },
        text.types[type],
        names[what],
        isUndone ? null : signed,
        data.filter.currency,
        note,
        orderNumber,
        customer,
        isUndone ? signed : null,
      ]
    }),
  })
}
