import { sql } from "drizzle-orm"
import {
  bigint,
  boolean,
  char,
  check,
  date,
  index,
  integer,
  pgTable,
  smallint,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"

import { channels, expenseKinds, orderSteps, paymentMethods } from "@/core/order"

import { id, moment, oneOf } from "../columns"
import { person } from "./people"
import { category, piece, pieceSize } from "./pieces"

export const currencies = ["EGP", "USD"] as const
export const papyrusKinds = ["natural", "aged"] as const

/** An order without the details of the customer, which are in `orderContact`. Amounts are piastres or cents. */
export const orders = pgTable(
  "orders",
  {
    id: id(),
    /** What people say on the phone: 4821 7350. It does not tell how many orders there are. */
    number: text().notNull().unique(),
    /** Made by the browser, so a double tap never makes two orders. */
    requestKey: uuid().notNull().unique(),
    /** What the browser sent with this key, as a fingerprint. */
    requestPrint: text().notNull().default(""),
    channel: text({ enum: channels }).notNull(),
    currency: text({ enum: currencies }).notNull(),
    country: char({ length: 2 }).notNull(),
    /** The governorate, only in Egypt. */
    region: text(),
    subtotal: integer().notNull(),
    deliveryFee: integer().notNull(),
    total: integer()
      .notNull()
      .generatedAlwaysAs(sql`subtotal + delivery_fee`),
    step: text({ enum: orderSteps }).notNull(),
    endReason: text(),
    /** A lost order that was paid, and the customer does not get the rest back. */
    keepsRest: boolean().notNull().default(false),
    /** When the customer ordered, which can be before somebody typed it in. */
    placedAt: moment().notNull(),
    dueOn: date(),
    courier: text(),
    trackingNumber: text(),
    createdBy: uuid()
      .notNull()
      .references(() => person.id),
    createdAt: moment().notNull().defaultNow(),
    updatedAt: moment().notNull().defaultNow(),
  },
  (table) => [
    check("orders_number", sql`${table.number} ~ '^[1-9][0-9]{7}$'`),
    check("orders_channel", oneOf(table.channel, channels)),
    check("orders_currency", oneOf(table.currency, currencies)),
    check("orders_country", sql`${table.country} ~ '^[A-Z]{2}$'`),
    check("orders_region", sql`${table.region} is null or ${table.country} = 'EG'`),
    check("orders_subtotal", sql`${table.subtotal} > 0`),
    check("orders_delivery_fee", sql`${table.deliveryFee} >= 0`),
    check("orders_step", oneOf(table.step, orderSteps)),
    check(
      "orders_end_reason",
      sql`(${table.step} in ('cancelled', 'returned')) = (${table.endReason} is not null)`,
    ),
    check("orders_keeps_rest", sql`not ${table.keepsRest} or ${table.step} in ('cancelled', 'returned')`),
    // A mistyped year would make every report wrong. One day more, because two clocks are never the same.
    check(
      "orders_placed_at",
      sql`${table.placedAt} between '2000-01-01' and ${table.createdAt} + interval '1 day'`,
    ),
    index("orders_by_time").on(table.placedAt),
    index("orders_by_step").on(table.step),
  ],
)

/** Who ordered. One row can be deleted when a customer asks for it, and the order and its money stay. */
export const orderContact = pgTable(
  "order_contact",
  {
    orderId: uuid()
      .primaryKey()
      .references(() => orders.id),
    name: text().notNull(),
    phone: text(),
    address: text(),
    note: text(),
  },
  (table) => [
    check("order_contact_name", sql`${table.name} <> ''`),
    check("order_contact_phone", sql`${table.phone} ~ '^\\+[1-9][0-9]{6,14}$'`),
    index("order_contact_by_phone").on(table.phone),
  ],
)

/** One kind of piece in an order. The names and the price are copies, so later changes never touch old orders. */
export const orderLine = pgTable(
  "order_line",
  {
    id: id(),
    orderId: uuid()
      .notNull()
      .references(() => orders.id),
    position: smallint().notNull(),
    categoryId: uuid()
      .notNull()
      .references(() => category.id),
    /** Empty for custom work, such as certificates for a school. */
    pieceId: uuid().references(() => piece.id),
    sizeId: uuid().references(() => pieceSize.id),
    titleEn: text().notNull(),
    titleAr: text().notNull(),
    widthCm: integer(),
    heightCm: integer(),
    papyrus: text({ enum: papyrusKinds }),
    /** The name that goes into the cartouche. */
    cartoucheName: text(),
    quantity: integer().notNull(),
    unitPrice: integer().notNull(),
    total: integer()
      .notNull()
      .generatedAlwaysAs(sql`unit_price * quantity`),
    /** These pieces were taken from the shelf, and go back to it once when the order is lost. */
    fromStock: boolean().notNull().default(false),
    stockReturnedAt: moment(),
  },
  (table) => [
    check("order_line_title", sql`${table.titleEn} <> '' and ${table.titleAr} <> ''`),
    check("order_line_piece", sql`(${table.pieceId} is null) = (${table.sizeId} is null)`),
    check("order_line_size", sql`(${table.widthCm} is null) = (${table.heightCm} is null)`),
    check("order_line_papyrus", oneOf(table.papyrus, papyrusKinds)),
    check("order_line_cartouche", sql`char_length(${table.cartoucheName}) between 1 and 40`),
    check("order_line_quantity", sql`${table.quantity} between 1 and 10000`),
    check("order_line_price", sql`${table.unitPrice} >= 0`),
    check("order_line_stock", sql`${table.stockReturnedAt} is null or ${table.fromStock}`),
    index("order_line_by_order").on(table.orderId),
    index("order_line_by_piece").on(table.pieceId),
  ],
)

export const eventKinds = [
  "placed",
  "step",
  "note",
  "payment",
  "payment-undone",
  "rest-kept",
  "details",
] as const

/** What happened to an order, in the order in which it happened. */
export const orderEvent = pgTable(
  "order_event",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    orderId: uuid()
      .notNull()
      .references(() => orders.id),
    at: moment().notNull().defaultNow(),
    actorId: uuid()
      .notNull()
      .references(() => person.id),
    kind: text({ enum: eventKinds }).notNull(),
    step: text({ enum: orderSteps }),
    note: text(),
  },
  (table) => [
    check("order_event_kind", oneOf(table.kind, eventKinds)),
    check("order_event_step", oneOf(table.step, orderSteps)),
    check("order_event_has_step", sql`(${table.kind} in ('placed', 'step')) = (${table.step} is not null)`),
    index("order_event_by_order").on(table.orderId),
  ],
)

/** Money from a customer, or back to a customer. A mistake is crossed out and never deleted. */
export const payment = pgTable(
  "payment",
  {
    id: id(),
    requestKey: uuid().notNull().unique(),
    orderId: uuid()
      .notNull()
      .references(() => orders.id),
    kind: text({ enum: ["in", "back"] }).notNull(),
    method: text({ enum: paymentMethods }).notNull(),
    amount: integer().notNull(),
    /** The day in Cairo on which the money moved. */
    paidOn: date().notNull(),
    /** The number of the transfer. */
    reference: text(),
    createdBy: uuid()
      .notNull()
      .references(() => person.id),
    createdAt: moment().notNull().defaultNow(),
    undoneAt: moment(),
    undoneBy: uuid().references(() => person.id),
  },
  (table) => [
    check("payment_kind", oneOf(table.kind, ["in", "back"])),
    check("payment_method", oneOf(table.method, paymentMethods)),
    check("payment_amount", sql`${table.amount} > 0`),
    check(
      "payment_paid_on",
      sql`${table.paidOn} between '2000-01-01' and ${table.createdAt} + interval '1 day'`,
    ),
    check("payment_undone", sql`(${table.undoneAt} is null) = (${table.undoneBy} is null)`),
    // The same transfer can only pay once.
    uniqueIndex("payment_reference_once")
      .on(table.method, table.reference)
      .where(sql`${table.reference} is not null and ${table.undoneAt} is null and ${table.kind} = 'in'`),
    index("payment_by_order").on(table.orderId),
    index("payment_by_day").on(table.paidOn),
  ],
)

/** What the shop spends. A mistake is crossed out and never deleted. */
export const expense = pgTable(
  "expense",
  {
    id: id(),
    requestKey: uuid().notNull().unique(),
    spentOn: date().notNull(),
    kind: text({ enum: expenseKinds }).notNull(),
    amount: integer().notNull(),
    currency: text({ enum: currencies }).notNull(),
    note: text(),
    createdBy: uuid()
      .notNull()
      .references(() => person.id),
    createdAt: moment().notNull().defaultNow(),
    undoneAt: moment(),
    undoneBy: uuid().references(() => person.id),
  },
  (table) => [
    check("expense_kind", oneOf(table.kind, expenseKinds)),
    check("expense_amount", sql`${table.amount} > 0`),
    check("expense_currency", oneOf(table.currency, currencies)),
    check(
      "expense_spent_on",
      sql`${table.spentOn} between '2000-01-01' and ${table.createdAt} + interval '1 day'`,
    ),
    check("expense_undone", sql`(${table.undoneAt} is null) = (${table.undoneBy} is null)`),
    index("expense_by_day").on(table.spentOn),
  ],
)

/** One row about the database itself. */
export const shopState = pgTable(
  "shop_state",
  {
    id: smallint().primaryKey().default(1),
    /** The orders and the money in this database are invented, and every page of the dashboard says so. */
    isExample: boolean().notNull().default(false),
  },
  (table) => [check("shop_state_one_row", sql`${table.id} = 1`)],
)
