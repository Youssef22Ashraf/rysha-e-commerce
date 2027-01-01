import { read } from "@/server/gate"
import { listHistory } from "@/server/history"

export const getHistory = read("history.see", listHistory)
export type HistoryLine = Awaited<ReturnType<typeof getHistory>>["lines"][number]
