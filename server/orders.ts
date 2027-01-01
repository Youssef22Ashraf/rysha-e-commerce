import "server-only"

import { createHash, randomInt } from "node:crypto"
import { and, asc, desc, eq, exists, inArray, isNotNull, isNull, or, sql, type SQL } from "drizzle-orm"

import {
  canMove,
  isLost,
  lostSteps,
  openSteps,
  subtotalOf,
  type Channel,
  type OrderStep,
  type PaymentMethod,
} from "@/core/order"
import type { OrderFilter, OrderGroup } from "@/core/order-filter"
import { dayOf, type Day } from "@/core/period"
import { can } from "@/core/permissions"
import { Refusal } from "@/core/problems"
import type { Papyrus } from "@/core/product"

import {
  category,
  orderContact,
  orderEvent,
  orderLine,
  orders,
  payment,
  person,
  piece,
  pieceSize,
} from "./db/schema"
import type { Reader, Transaction, Work } from "./gate"
import { found, onlyOne, onlySame } from "./only-one"
import { listCategories, listPieces } from "./pieces"
import { countAll, isOrder, isPlacedIn, isSale, moneyIn, paidFor, sumOf } from "./sql"

export const ORDERS_PER_PAGE = 50

function groupIs(group: OrderGroup): SQL | undefined {
  switch (group) {
    case "sale":
      return isSale
    case "open":
      return inArray(orders.step, [...openSteps])
    case "late":
      return and(inArray(orders.step, [...openSteps]), sql`${orders.dueOn} < ${dayOf(new Date())}::date`)
    case "to-collect":
      return and(isSale, sql`${paidFor} < ${orders.total}`)
    case "delivered-unpaid":
      return and(eq(orders.step, "delivered"), sql`${paidFor} < ${orders.total}`)
    case "to-give-back":
      return and(inArray(orders.step, [...lostSteps]), eq(orders.keepsRest, false), sql`${paidFor} > 0`)
    default:
      return eq(orders.step, group)
  }
}

/** Searches the number, the name and the phone. Signs that mean something in SQL are searched like any other sign. */
function hasWords(words: string): SQL | undefined {
  const pattern = `%${words.replace(/[\\%_]/g, "\\$&")}%`
  const digits = words.replace(/\D/g, "").replace(/^0/, "")
  return or(
    sql`${orderContact.name} ilike ${pattern}`,
    digits ? sql`${orders.number} like ${`%${digits}%`}` : undefined,
    digits.length >= 4 ? sql`${orderContact.phone} like ${`%${digits}%`}` : undefined,
  )
}

function placeIs(place: string): SQL | undefined {
  const [country = "", region] = place.split("-")
  return and(
    eq(orders.country, country),
    region === "none" ? isNull(orders.region) : region ? eq(orders.region, region) : undefined,
  )
}

const matches = (tx: Transaction, filter: OrderFilter) =>
  and(
    filter.words ? hasWords(filter.words) : undefined,
    filter.group ? groupIs(filter.group) : undefined,
    filter.channel ? eq(orders.channel, filter.channel) : undefined,
    filter.currency ? eq(orders.currency, filter.currency) : undefined,
    filter.place ? placeIs(filter.place) : undefined,
    filter.period ? isPlacedIn(filter.period) : undefined,
    filter.categoryId
      ? exists(
          tx
            .select({ one: sql`1` })
            .from(orderLine)
            .where(and(eq(orderLine.orderId, orders.id), eq(orderLine.categoryId, filter.categoryId))),
        )
      : undefined,
  )

const firstLine = (column: "title_en" | "title_ar") =>
  sql`(select ${sql.identifier(column)} from order_line l where l.order_id = ${orders}.id order by position limit 1)`.mapWith(
    String,
  )

const listColumns = {
  id: orders.id,
  number: orders.number,
  step: orders.step,
  keepsRest: orders.keepsRest,
  channel: orders.channel,
  placedAt: orders.placedAt,
  dueOn: orders.dueOn,
  currency: orders.currency,
  country: orders.country,
  region: orders.region,
  subtotal: orders.subtotal,
  deliveryFee: orders.deliveryFee,
  total: orders.total,
  paid: paidFor,
  customer: orderContact.name,
  titleEn: firstLine("title_en"),
  titleAr: firstLine("title_ar"),
  lines: sql`(select count(*) from order_line l where l.order_id = ${orders}.id)::int`.mapWith(Number),
  pieces: sql`(select sum(quantity) from order_line l where l.order_id = ${orders}.id)::int`.mapWith(Number),
}

const selectOrders = (tx: Transaction, filter: OrderFilter) =>
  tx
    .select(listColumns)
    .from(orders)
    .leftJoin(orderContact, eq(orderContact.orderId, orders.id))
    .where(matches(tx, filter))
    .orderBy(desc(orders.placedAt), desc(orders.createdAt))

export async function listOrders({ tx, person: me }: Reader, filter: OrderFilter) {
  const rows = await selectOrders(tx, filter)
    .limit(ORDERS_PER_PAGE)
    .offset((filter.page - 1) * ORDERS_PER_PAGE)
  const totals = await tx
    .select({ currency: orders.currency, count: countAll, total: sumOf(sql`${orders.total}`) })
    .from(orders)
    .leftJoin(orderContact, eq(orderContact.orderId, orders.id))
    .where(matches(tx, filter))
    .groupBy(orders.currency)
    .orderBy(asc(orders.currency))
  return {
    rows,
    count: totals.reduce((sum, { count }) => sum + count, 0),
    // With these sums and the choices above the list, anybody could read how much the shop sells.
    totals: can(me.role, "reports.see") ? totals : undefined,
  }
}

/** The whole list for a file. */
export async function exportOrders({ tx }: Reader, filter: OrderFilter) {
  return await selectOrders(tx, filter).limit(20_000)
}

export async function findOrder({ tx }: Reader, number: string) {
  const [order] = await tx
    .select({
      id: orders.id,
      number: orders.number,
      step: orders.step,
      endReason: orders.endReason,
      channel: orders.channel,
      currency: orders.currency,
      country: orders.country,
      region: orders.region,
      subtotal: orders.subtotal,
      deliveryFee: orders.deliveryFee,
      total: orders.total,
      paid: paidFor,
      placedAt: orders.placedAt,
      dueOn: orders.dueOn,
      courier: orders.courier,
      trackingNumber: orders.trackingNumber,
      keepsRest: orders.keepsRest,
      updatedAt: orders.updatedAt,
    })
    .from(orders)
    .where(eq(orders.number, number))
  if (!order) return undefined

  const [contact] = await tx
    .select({
      name: orderContact.name,
      phone: orderContact.phone,
      address: orderContact.address,
      note: orderContact.note,
    })
    .from(orderContact)
    .where(eq(orderContact.orderId, order.id))
  const lines = await tx
    .select({
      id: orderLine.id,
      titleEn: orderLine.titleEn,
      titleAr: orderLine.titleAr,
      widthCm: orderLine.widthCm,
      heightCm: orderLine.heightCm,
      papyrus: orderLine.papyrus,
      cartoucheName: orderLine.cartoucheName,
      quantity: orderLine.quantity,
      unitPrice: orderLine.unitPrice,
      total: orderLine.total,
      fromStock: orderLine.fromStock,
      photo: piece.photo,
    })
    .from(orderLine)
    .leftJoin(piece, eq(piece.id, orderLine.pieceId))
    .where(eq(orderLine.orderId, order.id))
    .orderBy(asc(orderLine.position))
  const events = await tx
    .select({
      id: orderEvent.id,
      at: orderEvent.at,
      who: person.name,
      kind: orderEvent.kind,
      step: orderEvent.step,
      note: orderEvent.note,
    })
    .from(orderEvent)
    .innerJoin(person, eq(person.id, orderEvent.actorId))
    .where(eq(orderEvent.orderId, order.id))
    .orderBy(desc(orderEvent.id))
  const payments = await tx
    .select({
      id: payment.id,
      kind: payment.kind,
      method: payment.method,
      amount: payment.amount,
      paidOn: payment.paidOn,
      reference: payment.reference,
      undoneAt: payment.undoneAt,
      who: person.name,
    })
    .from(payment)
    .innerJoin(person, eq(person.id, payment.createdBy))
    .where(eq(payment.orderId, order.id))
    .orderBy(asc(payment.paidOn), asc(payment.createdAt))
  return { ...order, contact, lines, events, payments }
}

/** What the form for a new order offers. */
export async function orderChoices(reader: Reader) {
  const categories = (await listCategories(reader)).filter(({ active }) => active)
  const pieces = await listPieces(reader)
  return {
    categories,
    pieces: pieces
      .filter(({ active, categoryId }) => active && categories.some(({ id }) => id === categoryId))
      .map((one) => ({ ...one, sizes: one.sizes.filter(({ active }) => active) }))
      .filter(({ sizes }) => sizes.length > 0),
  }
}

interface LineBase {
  readonly quantity: number
  readonly unitPrice: number
}

interface PieceLine extends LineBase {
  readonly kind: "piece"
  readonly sizeId: string
  readonly papyrus: Papyrus
  readonly cartoucheName: string | null
}

interface CustomLine extends LineBase {
  readonly kind: "custom"
  readonly categoryId: string
  readonly title: string
}

export interface PaymentDetails {
  readonly method: PaymentMethod
  readonly amount: number
  readonly reference: string | null
}

export interface NewOrder {
  readonly requestKey: string
  readonly channel: Channel
  readonly currency: "EGP" | "USD"
  readonly country: string
  readonly region: string | null
  readonly placedOn: Day
  readonly dueOn: Day | null
  readonly step: Exclude<OrderStep, "cancelled" | "returned">
  readonly contact: {
    readonly name: string
    readonly phone: string | null
    readonly address: string | null
    readonly note: string | null
  }
  readonly lines: readonly (PieceLine | CustomLine)[]
  readonly deliveryFee: number
  /** False for an old order, when the shelf was counted after it. */
  readonly takesStock: boolean
  readonly paid: PaymentDetails | null
}

/** Noon in Cairo is the same day everywhere. An order from today gets the time of now. */
function momentOf(day: Day): Date {
  const now = new Date()
  return day === dayOf(now) ? now : new Date(`${day}T10:00:00Z`)
}

/** The same request always has the same print, and with the smallest correction another one. */
const printOf = (order: NewOrder) => createHash("sha256").update(JSON.stringify(order)).digest("hex")

/** The same button, pressed twice, gives the order that is already there. */
async function insertOrder(tx: Transaction, values: Omit<typeof orders.$inferInsert, "number">) {
  for (let tries = 0; tries < 5; tries++) {
    const [made] = await tx
      .insert(orders)
      .values({ ...values, number: String(randomInt(10_000_000, 100_000_000)) })
      .onConflictDoNothing()
      .returning({ id: orders.id, number: orders.number })
    if (made) return { ...made, isNew: true }
    const [known] = await tx
      .select({ id: orders.id, number: orders.number, requestPrint: orders.requestPrint })
      .from(orders)
      .where(eq(orders.requestKey, values.requestKey))
    // The first answer was lost, and the person corrected something before the second try.
    if (known && known.requestPrint !== values.requestPrint) throw new Refusal("already-saved")
    if (known) return { ...known, isNew: false }
  }
  throw new Error("No free order number")
}

/** Takes pieces from the shelf. The database itself refuses when there are not enough. */
async function takeFromShelf(tx: Transaction, lines: readonly PieceLine[]): Promise<ReadonlySet<string>> {
  const taken = new Set<string>()
  const wanted = new Map<string, number>()
  for (const { sizeId, quantity } of lines) wanted.set(sizeId, (wanted.get(sizeId) ?? 0) + quantity)
  for (const [sizeId, quantity] of [...wanted].toSorted(([a], [b]) => (a < b ? -1 : 1))) {
    const [size] = await tx
      .select({ available: pieceSize.available })
      .from(pieceSize)
      .where(eq(pieceSize.id, sizeId))
    // This size is made for each order.
    if (size === undefined || size.available === null) continue
    const rows = await tx
      .update(pieceSize)
      .set({ available: sql`${pieceSize.available} - ${quantity}::int` })
      .where(and(eq(pieceSize.id, sizeId), sql`${pieceSize.available} >= ${quantity}::int`))
      .returning({ id: pieceSize.id })
    if (rows.length === 0) throw new Refusal("not-enough-stock")
    taken.add(sizeId)
  }
  return taken
}

/**
 * The only function that makes an order. The dashboard uses it, and the website will use it as well. The browser only
 * says what was chosen and agreed: the sum is calculated here.
 */
export async function placeOrder(work: Work, order: NewOrder) {
  const { tx, person: me, recordOrder } = work
  const { requestKey, channel, currency, country, region, dueOn, step, deliveryFee, lines } = order
  const subtotal = subtotalOf(lines)
  if (subtotal <= 0) throw new Refusal("no-price")
  const { id, number, isNew } = await insertOrder(tx, {
    requestKey,
    requestPrint: printOf(order),
    channel,
    currency,
    country,
    region: country === "EG" ? region : null,
    dueOn,
    step,
    subtotal,
    deliveryFee,
    placedAt: momentOf(order.placedOn),
    createdBy: me.id,
  })
  if (!isNew) {
    work.nothingNew()
    return { number }
  }

  const pieceLines = lines.filter((line) => line.kind === "piece")
  const taken = order.takesStock ? await takeFromShelf(tx, pieceLines) : new Set<string>()
  const sizes = await sizesWithPiece(
    tx,
    pieceLines.map(({ sizeId }) => sizeId),
  )
  await tx.insert(orderContact).values({ orderId: id, ...order.contact })
  await tx.insert(orderLine).values(
    lines.map((line, position) => {
      const base = { orderId: id, position, quantity: line.quantity, unitPrice: line.unitPrice }
      if (line.kind === "custom") {
        return { ...base, categoryId: line.categoryId, titleEn: line.title, titleAr: line.title }
      }
      const { sizeId, papyrus, cartoucheName } = line
      const size = sizes.find((one) => one.sizeId === sizeId)
      if (!size) throw new Refusal("not-found")
      return {
        ...base,
        ...size,
        papyrus,
        cartoucheName: size.takesName ? cartoucheName : null,
        fromStock: taken.has(sizeId),
      }
    }),
  )
  await recordOrder({ orderId: id, kind: "placed", step })
  if (order.paid) {
    await addPayment(work, {
      requestKey,
      orderId: id,
      kind: "in",
      paidOn: order.placedOn,
      ...order.paid,
    })
  }
  return { number }
}

const sizesWithPiece = async (tx: Transaction, ids: readonly string[]) =>
  ids.length === 0
    ? []
    : await tx
        .select({
          sizeId: pieceSize.id,
          pieceId: piece.id,
          categoryId: piece.categoryId,
          titleEn: piece.nameEn,
          titleAr: piece.nameAr,
          takesName: piece.takesName,
          widthCm: pieceSize.widthCm,
          heightCm: pieceSize.heightCm,
        })
        .from(pieceSize)
        .innerJoin(piece, eq(piece.id, pieceSize.pieceId))
        .where(inArray(pieceSize.id, [...ids]))

export interface Move {
  readonly id: string
  readonly from: OrderStep
  readonly to: OrderStep
  /** Why the order ends without a sale. */
  readonly reason: string | null
  readonly courier: string | null
  readonly trackingNumber: string | null
}

export async function moveOrder({ tx, recordOrder }: Work, move: Move) {
  const { id, from, to, reason, courier, trackingNumber } = move
  if (!canMove(from, to)) throw new Refusal("step-not-possible")
  if (isLost(to) && reason === null) throw new Refusal("invalid")
  const rows = await tx
    .update(orders)
    .set({
      step: to,
      endReason: isLost(to) ? reason : null,
      // One step back from "delivered" keeps what was written down.
      ...(from === "ready" && to === "sent" && { courier, trackingNumber }),
      updatedAt: new Date(),
    })
    .where(and(isOrder(id), eq(orders.step, from)))
    .returning({ id: orders.id })
  onlyOne(rows)
  if (isLost(to)) await backToShelf(tx, id)
  await recordOrder({ orderId: id, kind: "step", step: to, note: isLost(to) ? reason : null })
}

/** Puts the pieces of a lost order back. Each line remembers it, so it happens once. */
async function backToShelf(tx: Transaction, orderId: string) {
  const lines = await tx
    .update(orderLine)
    .set({ stockReturnedAt: new Date() })
    .where(and(eq(orderLine.orderId, orderId), orderLine.fromStock, isNull(orderLine.stockReturnedAt)))
    .returning({ sizeId: orderLine.sizeId, quantity: orderLine.quantity })
  for (const { sizeId, quantity } of lines) {
    if (sizeId === null) continue
    await tx
      .update(pieceSize)
      .set({ available: sql`${pieceSize.available} + ${quantity}::int` })
      // A size that is made for each order since then has no shelf any more.
      .where(and(eq(pieceSize.id, sizeId), isNotNull(pieceSize.available)))
      .returning({ id: pieceSize.id })
  }
}

export interface OrderDetails {
  readonly id: string
  /** When the order on the screen was changed last, so two people never overwrite each other. */
  readonly seen: Date
  readonly dueOn: Day | null
  readonly name: string
  readonly phone: string | null
  readonly address: string | null
  readonly note: string | null
}

export async function changeDetails(
  { tx, recordOrder }: Work,
  { id, seen, dueOn, ...contact }: OrderDetails,
) {
  const [before] = await tx.select({ dueOn: orders.dueOn }).from(orders).where(isOrder(id))
  onlyOne(
    await tx
      .update(orders)
      .set({ dueOn, updatedAt: new Date() })
      // JavaScript only knows milliseconds, and PostgreSQL counts finer.
      .where(and(isOrder(id), sql`date_trunc('milliseconds', ${orders.updatedAt}) = ${seen}`))
      .returning({ id: orders.id }),
  )
  onlyOne(
    await tx
      .update(orderContact)
      .set(contact)
      .where(eq(orderContact.orderId, id))
      .returning({ id: orderContact.orderId }),
  )
  // Names and phones stay out of the history, so a customer can ask us to forget them.
  await recordOrder({ orderId: id, kind: "details", note: before?.dueOn === dueOn ? null : dueOn })
}

export async function addNote({ tx, recordOrder }: Work, { id, note }: { id: string; note: string }) {
  found(await tx.select({ id: orders.id }).from(orders).where(isOrder(id)))
  await recordOrder({ orderId: id, kind: "note", note })
}

export interface NewPayment extends PaymentDetails {
  readonly requestKey: string
  readonly orderId: string
  readonly kind: "in" | "back"
  readonly paidOn: Day
}

async function paidUntilNow(tx: Transaction, orderId: string) {
  const [row] = await tx
    .select({ paid: sumOf(moneyIn) })
    .from(payment)
    .where(and(eq(payment.orderId, orderId), isNull(payment.undoneAt)))
  return row?.paid ?? 0
}

/** Writes down money that has moved. Nobody can pay more than the order costs, or get back more than was paid. */
export async function addPayment({ tx, person: me, recordOrder, nothingNew }: Work, input: NewPayment) {
  const { orderId, kind, method, amount, reference } = input
  const [known] = await tx
    .select({
      orderId: payment.orderId,
      kind: payment.kind,
      method: payment.method,
      amount: payment.amount,
      paidOn: payment.paidOn,
      reference: payment.reference,
    })
    .from(payment)
    .where(eq(payment.requestKey, input.requestKey))
  if (known) {
    onlySame(known, input)
    nothingNew()
    return
  }
  const order = found(
    await tx.select({ step: orders.step, total: orders.total }).from(orders).where(isOrder(orderId)),
  )
  const paid = await paidUntilNow(tx, orderId)
  if (kind === "in" && (isLost(order.step) || paid + amount > order.total)) {
    throw new Refusal("payment-too-high")
  }
  if (kind === "back" && amount > paid) throw new Refusal("refund-too-high")
  if (kind === "in" && reference !== null) {
    const [used] = await tx
      .select({ id: payment.id })
      .from(payment)
      .where(
        and(
          eq(payment.method, method),
          eq(payment.reference, reference),
          eq(payment.kind, "in"),
          isNull(payment.undoneAt),
        ),
      )
    if (used) throw new Refusal("reference-used")
  }
  await tx.insert(payment).values({ ...input, createdBy: me.id })
  await recordOrder({ orderId, kind: "payment", note: `${kind}:${method}:${amount}` })
}

/**
 * A lost order does not always give everything back: the delivery was paid, or the customer left the money for the next
 * order. An owner says so, and then the order no longer waits. `rest` is what stood on the screen.
 */
export async function keepRest({ tx, recordOrder }: Work, { id, rest }: { id: string; rest: number }) {
  const paid = await paidUntilNow(tx, id)
  if (paid !== rest) throw new Refusal("changed-meanwhile")
  onlyOne(
    await tx
      .update(orders)
      .set({ keepsRest: true, updatedAt: new Date() })
      .where(and(isOrder(id), inArray(orders.step, [...lostSteps]), eq(orders.keepsRest, false)))
      .returning({ id: orders.id }),
  )
  await recordOrder({ orderId: id, kind: "rest-kept", note: String(rest) })
}

/** Crosses out a payment that was typed by mistake. It stays visible. */
export async function undoPayment({ tx, person: me, recordOrder }: Work, { id }: { id: string }) {
  const rows = await tx
    .update(payment)
    .set({ undoneAt: new Date(), undoneBy: me.id })
    .where(and(eq(payment.id, id), isNull(payment.undoneAt)))
    .returning({
      orderId: payment.orderId,
      kind: payment.kind,
      method: payment.method,
      amount: payment.amount,
    })
  const { orderId, kind, method, amount } = onlyOne(rows)
  const paid = await paidUntilNow(tx, orderId)
  const { total } = found(await tx.select({ total: orders.total }).from(orders).where(isOrder(orderId)))
  if (paid < 0) throw new Refusal("refund-too-high")
  if (paid > total) throw new Refusal("payment-too-high")
  await recordOrder({ orderId, kind: "payment-undone", note: `${kind}:${method}:${amount}` })
}

/** What the workshop has to make, the most urgent first. It has no name, phone, address or price of a customer. */
export async function listWork({ tx }: Reader) {
  return await tx
    .select({
      id: orderLine.id,
      number: orders.number,
      step: orders.step,
      dueOn: orders.dueOn,
      placedAt: orders.placedAt,
      titleEn: orderLine.titleEn,
      titleAr: orderLine.titleAr,
      widthCm: orderLine.widthCm,
      heightCm: orderLine.heightCm,
      papyrus: orderLine.papyrus,
      cartoucheName: orderLine.cartoucheName,
      quantity: orderLine.quantity,
      fromStock: orderLine.fromStock,
      photo: piece.photo,
      categoryEn: category.nameEn,
      categoryAr: category.nameAr,
    })
    .from(orderLine)
    .innerJoin(orders, eq(orders.id, orderLine.orderId))
    .innerJoin(category, eq(category.id, orderLine.categoryId))
    .leftJoin(piece, eq(piece.id, orderLine.pieceId))
    .where(inArray(orders.step, ["confirmed", "preparing"]))
    .orderBy(sql`${orders.dueOn} nulls last`, asc(orders.placedAt), asc(orderLine.position))
}
