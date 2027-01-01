"use server"

import { z } from "zod"

import { channels, openSteps, orderSteps, paymentMethods, subtotalOf } from "@/core/order"
import { readPhone } from "@/core/phone"
import { governorates, isCountry } from "@/core/places"
import { lineOfText, optionalLine, optionalText } from "@/core/plain-text"
import * as shared from "@/features/dashboard/inputs"
import { change } from "@/server/gate"
import * as orders from "@/server/orders"

const phone = z
  .string()
  .max(40)
  .transform((typed, context) => {
    if (!typed.trim()) return null
    const number = readPhone(typed)
    if (number === null) context.addIssue({ code: "custom" })
    return number
  })

const contact = { name: lineOfText(80), phone, address: optionalText(300), note: optionalText(500) }

const price = z.int().min(0).max(1_000_000_000)
const quantity = z.int().min(1).max(10_000)

const paymentDetails = {
  method: z.enum(paymentMethods),
  amount: shared.amount,
  reference: optionalLine(60),
}

export const placeOrder = change({
  name: "order.new",
  needs: "orders.change",
  input: z
    .strictObject({
      requestKey: shared.requestKey,
      channel: z.enum(channels),
      currency: shared.currency,
      country: z.string().refine(isCountry),
      region: z.enum(governorates).nullable(),
      placedOn: shared.pastDay,
      dueOn: shared.day.nullable(),
      step: z.enum([...openSteps, "delivered"]),
      contact: z.strictObject(contact),
      lines: z
        .array(
          z.discriminatedUnion("kind", [
            z.strictObject({
              kind: z.literal("piece"),
              sizeId: shared.id,
              papyrus: z.enum(["natural", "aged"]),
              cartoucheName: optionalLine(40),
              quantity,
              unitPrice: price,
            }),
            z.strictObject({
              kind: z.literal("custom"),
              categoryId: shared.id,
              title: lineOfText(120),
              quantity,
              unitPrice: price,
            }),
          ]),
        )
        .min(1)
        .max(40),
      deliveryFee: price,
      takesStock: z.boolean(),
      paid: z.strictObject(paymentDetails).nullable(),
    })
    // The sum still has to fit into the database.
    .refine(({ lines, deliveryFee }) => subtotalOf(lines) + deliveryFee < 2e9, { path: ["lines"] }),
  run: orders.placeOrder,
})

export const moveOrder = change({
  name: "order.step",
  needs: "orders.change",
  input: z.strictObject({
    id: shared.id,
    from: z.enum(orderSteps),
    to: z.enum(orderSteps),
    reason: optionalLine(200),
    courier: optionalLine(60),
    trackingNumber: optionalLine(60),
  }),
  run: orders.moveOrder,
})

export const changeDetails = change({
  name: "order.details",
  needs: "orders.change",
  input: z.strictObject({
    id: shared.id,
    seen: z.iso.datetime().transform((text) => new Date(text)),
    dueOn: shared.day.nullable(),
    ...contact,
  }),
  run: orders.changeDetails,
})

export const addNote = change({
  name: "order.note",
  needs: "orders.change",
  input: z.strictObject({ id: shared.id, note: lineOfText(500) }),
  run: orders.addNote,
})

export const addPayment = change({
  name: "payment.new",
  needs: "payments.add",
  input: z.strictObject({
    requestKey: shared.requestKey,
    orderId: shared.id,
    kind: z.enum(["in", "back"]),
    paidOn: shared.pastDay,
    ...paymentDetails,
  }),
  run: orders.addPayment,
})

/** The customer does not get the rest back, for example the delivery fee of an order that came back. */
export const keepRest = change({
  name: "order.keep-rest",
  needs: "payments.undo",
  input: z.strictObject({ id: shared.id, rest: shared.amount }),
  run: orders.keepRest,
})

export const undoPayment = change({
  name: "payment.undo",
  needs: "payments.undo",
  input: z.strictObject({ id: shared.id }),
  run: orders.undoPayment,
})
