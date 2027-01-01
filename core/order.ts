/** The way of an order, from the first message until the customer has it. */
export const openSteps = ["new", "confirmed", "preparing", "ready", "sent"] as const
/** Orders that did not become a sale. They never count as money earned. */
export const lostSteps = ["cancelled", "returned"] as const
export const orderSteps = [...openSteps, "delivered", ...lostSteps] as const

export type OpenStep = (typeof openSteps)[number]
export type LostStep = (typeof lostSteps)[number]
export type OrderStep = (typeof orderSteps)[number]

interface Moves {
  /** The next steps. The first one is the usual one. */
  readonly next: readonly OrderStep[]
  /** One step back, for a button that was pressed by mistake. */
  readonly back?: OrderStep
}

const moves: Readonly<Record<OrderStep, Moves>> = {
  new: { next: ["confirmed", "cancelled"] },
  confirmed: { next: ["preparing", "cancelled"], back: "new" },
  preparing: { next: ["ready", "cancelled"], back: "confirmed" },
  // Some customers come to the workshop, so a piece does not have to be sent.
  ready: { next: ["sent", "delivered", "cancelled"], back: "preparing" },
  sent: { next: ["delivered", "returned"], back: "ready" },
  delivered: { next: ["returned"], back: "sent" },
  cancelled: { next: [] },
  returned: { next: [] },
}

export const movesFrom = (step: OrderStep): Moves => moves[step]

export const canMove = (from: OrderStep, to: OrderStep): boolean =>
  moves[from].next.includes(to) || moves[from].back === to

const isOneOf = <T extends string>(list: readonly T[], value: string): value is T =>
  list.some((item) => item === value)

export const isLost = (step: OrderStep): step is LostStep => isOneOf(lostSteps, step)
export const isOpen = (step: OrderStep): step is OpenStep => isOneOf(openSteps, step)

export const channels = [
  "instagram",
  "whatsapp",
  "facebook",
  "website",
  "workshop",
  "market",
  "other",
] as const
export type Channel = (typeof channels)[number]

export const paymentMethods = ["cash", "instapay", "wallet", "bank", "card"] as const
export type PaymentMethod = (typeof paymentMethods)[number]

export const expenseKinds = [
  "materials",
  "frames",
  "delivery",
  "advertising",
  "wages",
  "fees",
  "tools",
  "other",
] as const
export type ExpenseKind = (typeof expenseKinds)[number]

export type PaymentState = "unpaid" | "part" | "paid" | "give-back" | "kept" | "nothing"

interface OrderMoney {
  readonly step: OrderStep
  readonly total: number
  /** The money in, less the money back. */
  readonly paid: number
  /** The order was lost, and an owner decided that the customer does not get the rest back. */
  readonly keepsRest: boolean
}

/** What is still open between the shop and the customer. */
export function paymentState({ step, total, paid, keepsRest }: OrderMoney): PaymentState {
  if (isLost(step)) return paid <= 0 ? "nothing" : keepsRest ? "kept" : "give-back"
  if (paid >= total) return "paid"
  return paid > 0 ? "part" : "unpaid"
}

/** What the customer still has to pay. Nothing for an order that did not become a sale. */
export const openAmount = (step: OrderStep, total: number, paid: number): number =>
  isLost(step) ? 0 : Math.max(0, total - paid)

interface Line {
  readonly unitPrice: number
  readonly quantity: number
}

/** The only place that adds up an order that is typed into the dashboard. */
export const subtotalOf = (lines: readonly Line[]): number =>
  lines.reduce((sum, { unitPrice, quantity }) => sum + unitPrice * quantity, 0)

/** An order number as people read it out: 4821 7350. */
export const spokenNumber = (number: string): string => number.replace(/^(\d{4})(\d{4})$/, "$1 $2")
