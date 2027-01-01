import { MessageCircle } from "lucide-react"
import { notFound } from "next/navigation"
import type { ReactNode } from "react"

import { Panel } from "@/components/charts/chart-panel"
import { Button } from "@/components/ui/button"
import { comma, type Locale } from "@/core/locale"
import { formatMoney, money } from "@/core/money"
import { isLost, isOpen, openAmount, paymentState, spokenNumber, type PaymentMethod } from "@/core/order"
import { dayOf } from "@/core/period"
import { whatsAppLink } from "@/core/phone"
import { formatCount, formatDay, formatMoment } from "@/lib/format"
import { getLocale } from "@/lib/get-locale"
import { placeName } from "@/lib/places"
import { cn } from "@/lib/utils"

import { BackLink } from "../../components/back-link"
import { CrossOut } from "../../components/cross-out"
import { PageHead } from "../../components/page-head"
import { StepBadge } from "../../components/step-badge"
import { channelNames, dashboardText, methodNames, paymentStateNames, stepNames } from "../../text"
import { undoPayment } from "../actions"
import { getOrder, type Order } from "../queries"
import { newOrderText, ordersText, orderText } from "../text"
import { AddNote, ChangeDetails } from "./detail-forms"
import { OrderMoves, OrderWay } from "./order-steps"
import { KeepRest, PaymentForms } from "./payment-forms"

interface PartProps {
  order: Order
  locale: Locale
}

/** Everything about one order, and everything that can happen to it next. */
export async function OrderPage({ number }: { number: string }) {
  const locale = await getLocale()
  const text = orderText[locale]
  const order = await getOrder(number)
  if (!order) notFound()
  return (
    <>
      <BackLink href="/dashboard/orders">{text.backToList}</BackLink>
      <PageHead
        title={text.title(spokenNumber(order.number))}
        text={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <StepBadge step={order.step} locale={locale} />
            {formatMoment(order.placedAt, locale)}
          </span>
        }
      />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-4">
          <Panel>
            {isLost(order.step) ? (
              <p>
                <span className="font-medium">{stepNames[locale][order.step]}:</span>{" "}
                <bdi>{order.endReason}</bdi>
              </p>
            ) : (
              <>
                <OrderWay step={order.step} />
                <div className="mt-6">
                  <OrderMoves
                    order={{
                      id: order.id,
                      step: order.step,
                      hasShelfPieces: order.lines.some(({ fromStock }) => fromStock),
                    }}
                  />
                </div>
              </>
            )}
          </Panel>
          <Lines order={order} locale={locale} />
          <Payments order={order} locale={locale} />
        </div>
        <div className="min-w-0 space-y-4">
          <Customer order={order} locale={locale} />
          <WhatHappened order={order} locale={locale} />
        </div>
      </div>
    </>
  )
}

function Lines({ order, locale }: PartProps) {
  const text = orderText[locale]
  const words = newOrderText[locale]
  const write = (amount: number) => formatMoney(money(amount, order.currency), locale)
  const state = paymentState(order)
  const left = openAmount(order.step, order.total, order.paid)
  const sums = [
    { name: text.subtotal, amount: order.subtotal },
    { name: text.delivery, amount: order.deliveryFee },
    { name: text.total, amount: order.total, isStrong: true },
    { name: text.paid, amount: order.paid },
    ...(state === "give-back"
      ? [{ name: text.toGiveBack, amount: order.paid, isStrong: true, isAlert: true }]
      : []),
    ...(left > 0 ? [{ name: text.open, amount: left, isStrong: true }] : []),
  ]
  return (
    <Panel>
      <h2>{text.pieces}</h2>
      <ul className="mt-2 divide-y">
        {order.lines.map((line) => {
          const details = [
            line.widthCm && line.heightCm ? words.sizeName(line.widthCm, line.heightCm) : null,
            line.papyrus && words.papyrusNames[line.papyrus],
            line.fromStock ? text.fromShelf : null,
          ].filter((detail) => detail !== null)
          return (
            <li key={line.id} className="flex gap-4 py-3">
              <span className="w-10 shrink-0 text-lg font-semibold tabular-nums">
                {formatCount(line.quantity, locale)}×
              </span>
              <span className="min-w-0 grow">
                <bdi className="font-medium">{locale === "ar" ? line.titleAr : line.titleEn}</bdi>
                {details.length > 0 && (
                  <span className="block text-sm text-muted-foreground">{details.join(comma[locale])}</span>
                )}
                {line.cartoucheName && (
                  <span className="mt-1 block text-sm">
                    {text.nameInside}:{" "}
                    <bdi className="rounded-full border-2 border-ochre px-2.5 py-0.5 font-medium">
                      {line.cartoucheName}
                    </bdi>
                  </span>
                )}
              </span>
              <span className="shrink-0 text-end">
                <span className="block font-medium tabular-nums">{write(line.total)}</span>
                {line.quantity > 1 && (
                  <span className="block text-sm text-muted-foreground">
                    {text.each(write(line.unitPrice))}
                  </span>
                )}
              </span>
            </li>
          )
        })}
      </ul>
      <dl className="ms-auto mt-2 max-w-sm space-y-1.5 border-t pt-4">
        {sums.map(({ name, amount, isStrong, isAlert }) => (
          <div
            key={name}
            className={cn(
              "flex justify-between gap-4",
              isStrong && "text-lg font-semibold",
              isAlert && "text-alert",
            )}
          >
            <dt>{name}</dt>
            <dd className="tabular-nums">{write(amount)}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}

function Payments({ order, locale }: PartProps) {
  const text = orderText[locale]
  const state = paymentState(order)
  return (
    <Panel>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2>{text.payments}</h2>
        <p
          className={cn(
            "font-medium",
            state === "paid" && "text-good",
            state === "give-back" && "text-alert",
          )}
        >
          {paymentStateNames[locale][state]}
        </p>
      </div>
      {order.payments.length === 0 ? (
        <p className="mt-2 text-muted-foreground">{text.noPayments}</p>
      ) : (
        <ul className="mt-2 divide-y">
          {order.payments.map((payment) => {
            const isUndone = payment.undoneAt !== null
            const written = formatMoney(money(payment.amount, order.currency), locale)
            return (
              <li
                key={payment.id}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5"
              >
                <span className={cn("min-w-0", isUndone && "text-muted-foreground line-through")}>
                  <span className="font-medium tabular-nums">{written}</span>{" "}
                  {payment.kind === "back" && <span className="font-medium text-alert">({text.back})</span>}
                  <span className="block text-sm text-muted-foreground">
                    {[
                      methodNames[locale][payment.method],
                      formatDay(payment.paidOn, locale),
                      payment.reference,
                    ]
                      .filter((part) => part !== null)
                      .join(comma[locale])}
                  </span>
                </span>
                {isUndone ? (
                  <span className="text-sm text-muted-foreground">{dashboardText[locale].crossedOut}</span>
                ) : (
                  order.canUndoPayments && (
                    <CrossOut
                      door={undoPayment}
                      id={payment.id}
                      about={written}
                      question={text.undoQuestion}
                    />
                  )
                )}
              </li>
            )
          })}
        </ul>
      )}
      <PaymentForms
        orderId={order.id}
        open={order.total - order.paid}
        paid={order.paid}
        isLost={isLost(order.step)}
        today={dayOf(new Date())}
      >
        {state === "give-back" && order.canUndoPayments && (
          <KeepRest id={order.id} rest={order.paid} currency={order.currency} />
        )}
      </PaymentForms>
    </Panel>
  )
}

const Detail = ({ name, children }: { name: string; children: ReactNode }) => (
  <div>
    <dt className="text-sm text-muted-foreground">{name}</dt>
    <dd className="break-words whitespace-pre-line">{children}</dd>
  </div>
)

function Customer({ order, locale }: PartProps) {
  const text = orderText[locale]
  const { contact, dueOn, step } = order
  const isLate = dueOn !== null && isOpen(step) && dueOn < dayOf(new Date())
  return (
    <Panel>
      <h2>{text.customer}</h2>
      {contact ? (
        <p className="mt-1 text-lg font-medium">
          <bdi>{contact.name}</bdi>
        </p>
      ) : (
        <p className="mt-1 text-muted-foreground">{text.erased}</p>
      )}
      {contact?.phone && (
        <Button asChild variant="outline" size="sm" className="my-3">
          <a href={whatsAppLink(contact.phone)} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden="true" />
            {text.openWhatsApp}
          </a>
        </Button>
      )}
      <dl className="mt-3 space-y-3">
        {contact?.phone && (
          <Detail name={text.phone}>
            <a href={`tel:${contact.phone}`} className="text-link">
              <bdi dir="ltr">{contact.phone}</bdi>
            </a>
          </Detail>
        )}
        <Detail name={text.place}>{placeName(order.country, order.region, locale)}</Detail>
        {contact?.address && (
          <Detail name={text.address}>
            <bdi>{contact.address}</bdi>
          </Detail>
        )}
        {contact?.note && (
          <Detail name={text.note}>
            <bdi>{contact.note}</bdi>
          </Detail>
        )}
        <Detail name={text.due}>
          {dueOn ? (
            <span className={cn(isLate && "font-medium text-alert")}>
              {formatDay(dueOn, locale)}
              {isLate && ` (${ordersText[locale].late})`}
            </span>
          ) : (
            text.noDay
          )}
        </Detail>
        <Detail name={text.channel}>{channelNames[locale][order.channel]}</Detail>
        {order.courier && <Detail name={text.courier}>{order.courier}</Detail>}
        {order.trackingNumber && (
          <Detail name={text.tracking}>
            <bdi>{order.trackingNumber}</bdi>
          </Detail>
        )}
      </dl>
      {contact && (
        <div className="mt-4">
          <ChangeDetails
            // Somebody else changed it, so the form starts again with the new state.
            key={order.updatedAt.toISOString()}
            id={order.id}
            seen={order.updatedAt.toISOString()}
            contact={contact}
            dueOn={dueOn}
          />
        </div>
      )}
    </Panel>
  )
}

/** Payments are written down as in:instapay:50000. */
function readPayment(note: string | null) {
  const [kind, method, amount] = note?.split(":") ?? []
  return { kind, method: method as PaymentMethod | undefined, amount: Number(amount ?? 0) }
}

function WhatHappened({ order, locale }: PartProps) {
  const text = orderText[locale]
  const titleOf = ({ kind, step, note }: Order["events"][number]) => {
    const payment = readPayment(note)
    const amount = formatMoney(money(payment.amount, order.currency), locale)
    switch (kind) {
      case "placed":
        return text.events.placed
      case "step":
        return text.events.step(step ? stepNames[locale][step] : "")
      case "payment":
        return payment.kind === "back" ? text.events.back(amount) : text.events.payment(amount)
      case "payment-undone":
        return text.events.undone(amount)
      case "rest-kept":
        return text.events.kept(formatMoney(money(Number(note ?? 0), order.currency), locale))
      case "details":
        return text.events.details
      case "note":
        return note
    }
  }
  return (
    <Panel>
      <h2>{text.history}</h2>
      <div className="mt-3">
        <AddNote id={order.id} />
      </div>
      <ol className="mt-4 space-y-4 border-s-2 border-ochre ps-4">
        {order.events.map((event) => (
          <li key={event.id}>
            <p
              className={cn(
                "break-words",
                event.kind === "note" && "rounded-md bg-accent px-3 py-2 whitespace-pre-line",
              )}
            >
              <bdi>{titleOf(event)}</bdi>
            </p>
            {event.kind === "step" && event.note && (
              <p className="text-sm">
                <bdi>{event.note}</bdi>
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              {formatMoment(event.at, locale)} {text.by} <bdi>{event.who}</bdi>
            </p>
          </li>
        ))}
      </ol>
    </Panel>
  )
}
