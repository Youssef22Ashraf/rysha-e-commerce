import { can } from "@/core/permissions"
import { orderFilter, type Choices } from "@/features/dashboard/filters"
import { read, readFile } from "@/server/gate"
import * as orders from "@/server/orders"
import { listCategories } from "@/server/pieces"

export const getOrders = read("orders.see", async (reader, choices: Choices) => {
  const categories = await listCategories(reader)
  const filter = orderFilter(choices, categories)
  return {
    ...(await orders.listOrders(reader, filter)),
    filter,
    categories,
    perPage: orders.ORDERS_PER_PAGE,
    canDownload: can(reader.person.role, "reports.see"),
  }
})

export const getOrder = read("orders.see", async (reader, number: string) => {
  const order = await orders.findOrder(reader, number)
  return order && { ...order, canUndoPayments: can(reader.person.role, "payments.undo") }
})

export type Order = NonNullable<Awaited<ReturnType<typeof getOrder>>>

export const getOrderChoices = read("orders.change", orders.orderChoices)
export type OrderChoices = Awaited<ReturnType<typeof getOrderChoices>>

/** With the file somebody could add up everything that the shop sells, and take all customers along. */
export const getOrdersFile = readFile("reports.see", async (reader, choices: Choices) => {
  const categories = await listCategories(reader)
  return await orders.exportOrders(reader, orderFilter(choices, categories))
})
