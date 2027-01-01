import { can } from "@/core/permissions"
import { read } from "@/server/gate"
import { listWork } from "@/server/orders"

export const getWork = read("work.see", async (reader) => ({
  lines: await listWork(reader),
  canOpenOrders: can(reader.person.role, "orders.see"),
}))
