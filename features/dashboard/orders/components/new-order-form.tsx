"use client"

import { Plus } from "lucide-react"
import { useRouter } from "next/navigation"
import { useId, useRef, useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field"
import { formatMoney, money } from "@/core/money"
import { channels, openSteps, paymentMethods, type Channel, type PaymentMethod } from "@/core/order"
import type { Day } from "@/core/period"
import { governorates, type Governorate } from "@/core/places"
import { priceForField, readPrice } from "@/core/typed-number"
import { addressIn } from "@/lib/pages"
import { governorateNames } from "@/lib/places"
import { useLocale } from "@/lib/use-locale"

import { DoorForm } from "../../components/door-form"
import type { TypedForm } from "../../components/typed-form"
import { currencies, type ShopCurrency } from "../../filters"
import { channelNames, dashboardText, methodNames, stepNames } from "../../text"
import { placeOrder } from "../actions"
import { newOrderText } from "../text"
import {
  emptyLine,
  OrderLine,
  sizeOf,
  totalOf,
  type CategoryChoice,
  type PieceChoice,
  type TypedLine,
} from "./order-lines"

const steps = [...openSteps, "delivered"] as const
const EGYPT = "EG"

interface NewOrderFormProps {
  pieces: readonly PieceChoice[]
  categories: readonly CategoryChoice[]
  countries: readonly { readonly code: string; readonly name: string }[]
  today: Day
}

/** One box of the form with its title. */
function Part({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="rounded-lg border bg-card p-4 sm:p-5">
      <h2 id={id} className="mb-4">
        {title}
      </h2>
      {children}
    </section>
  )
}

/** Writes an order down that came on Instagram, in the workshop, or anywhere else. The sum is always in sight. */
export function NewOrderForm({ pieces, categories, countries, today }: NewOrderFormProps) {
  const locale = useLocale()
  const text = newOrderText[locale]
  const { optional } = dashboardText[locale]
  const router = useRouter()
  const nextKey = useRef(1)
  const [lines, setLines] = useState<readonly TypedLine[]>([
    emptyLine(0, pieces.length > 0 ? "piece" : "custom"),
  ])
  const [currency, setCurrency] = useState<ShopCurrency>("EGP")
  const [country, setCountry] = useState(EGYPT)
  const [delivery, setDelivery] = useState("")
  const [takesStock, setTakesStock] = useState(true)
  const [isPaid, setIsPaid] = useState(false)
  // Undefined as long as nobody changed it: most payments are for the whole order.
  const [paid, setPaid] = useState<string>()

  const total =
    lines.reduce((sum, line) => sum + totalOf(line, pieces, currency), 0) + (readPrice(delivery) ?? 0)
  const isFromShelf = lines.some((line) => (sizeOf(line, pieces)?.available ?? null) !== null)
  const add = (kind: TypedLine["kind"]) => setLines([...lines, emptyLine(nextKey.current++, kind)])

  const readLine = (typed: TypedForm, line: TypedLine, index: number) => {
    const field = `lines.${index}`
    const quantity = typed.count(`${field}.quantity`)
    const unitPrice = typed.price(`${field}.unitPrice`)
    if (line.kind === "custom") {
      return {
        kind: line.kind,
        categoryId: typed.text(`${field}.categoryId`),
        title: typed.text(`${field}.title`),
        quantity,
        unitPrice,
      }
    }
    if (!line.sizeId) typed.wrong.push(line.pieceId ? `${field}.sizeId` : `${field}.pieceId`)
    return {
      kind: line.kind,
      sizeId: line.sizeId,
      papyrus: line.papyrus,
      cartoucheName: typed.text(`${field}.cartoucheName`),
      quantity,
      unitPrice,
    }
  }

  return (
    <DoorForm
      door={placeOrder}
      success={text.saved}
      submit={text.save}
      className="max-w-4xl space-y-4"
      onDone={({ number }) => router.push(addressIn(locale, `/dashboard/orders/${number}`))}
      read={(typed, requestKey) => ({
        requestKey,
        channel: typed.choice<Channel>("channel"),
        currency,
        country,
        region: country === EGYPT ? typed.choice<Governorate>("region") || null : null,
        placedOn: typed.text("placedOn"),
        dueOn: typed.day("dueOn"),
        step: typed.choice<(typeof steps)[number]>("step"),
        contact: {
          name: typed.text("contact.name"),
          phone: typed.text("contact.phone"),
          address: typed.text("contact.address"),
          note: typed.text("contact.note"),
        },
        lines: lines.map((line, index) => readLine(typed, line, index)),
        deliveryFee: typed.optionalPrice("deliveryFee") ?? 0,
        takesStock: typed.isChecked("takesStock"),
        paid: isPaid
          ? {
              method: typed.choice<PaymentMethod>("paid.method"),
              amount: typed.price("paid.amount"),
              reference: typed.text("paid.reference"),
            }
          : null,
      })}
    >
      {(isWrong) => (
        <>
          <Part title={text.what}>
            {pieces.length === 0 && <p className="mb-4 text-muted-foreground">{text.noPieces}</p>}
            <div className="space-y-3">
              {lines.map((line, index) => (
                <OrderLine
                  key={line.key}
                  line={line}
                  index={index}
                  pieces={pieces}
                  categories={categories}
                  currency={currency}
                  isWrong={isWrong}
                  onChange={(change) =>
                    setLines(lines.map((one) => (one.key === line.key ? { ...one, ...change } : one)))
                  }
                  onRemove={
                    lines.length > 1 ? () => setLines(lines.filter(({ key }) => key !== line.key)) : undefined
                  }
                />
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              {pieces.length > 0 && (
                <Button type="button" variant="outline" onClick={() => add("piece")}>
                  <Plus aria-hidden="true" />
                  {text.addPiece}
                </Button>
              )}
              <Button type="button" variant="outline" onClick={() => add("custom")}>
                <Plus aria-hidden="true" />
                {text.addCustom}
              </Button>
            </div>
            {isFromShelf && (
              <div className="mt-4">
                <Checkbox
                  name="takesStock"
                  checked={takesStock}
                  onChange={({ currentTarget: { checked } }) => setTakesStock(checked)}
                  label={text.takesStock}
                />
                <p className="ps-8 text-sm text-muted-foreground">{text.takesStockHint}</p>
              </div>
            )}
          </Part>

          <Part title={text.who}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={text.name} isWrong={isWrong("contact.name")}>
                {(field) => (
                  <Input {...field} name="contact.name" maxLength={80} autoComplete="off" required />
                )}
              </Field>
              <Field
                label={text.phone}
                note={optional}
                hint={text.phoneHint}
                isWrong={isWrong("contact.phone")}
              >
                {(field) => (
                  <Input
                    {...field}
                    name="contact.phone"
                    type="tel"
                    autoComplete="off"
                    dir="ltr"
                    className="rtl:text-right"
                  />
                )}
              </Field>
              <Field label={text.country} isWrong={isWrong("country")}>
                {(field) => (
                  <Select
                    {...field}
                    value={country}
                    onChange={({ currentTarget: { value } }) => setCountry(value)}
                  >
                    {countries.map(({ code, name }) => (
                      <option key={code} value={code}>
                        {name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              {country === EGYPT && (
                <Field label={text.region} note={optional} isWrong={isWrong("region")}>
                  {(field) => (
                    <Select {...field} name="region" defaultValue="">
                      <option value="">{text.chooseRegion}</option>
                      {governorates.map((code) => (
                        <option key={code} value={code}>
                          {governorateNames[locale][code]}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              )}
              <Field
                label={text.address}
                note={optional}
                isWrong={isWrong("contact.address")}
                className="sm:col-span-2"
              >
                {(field) => <Textarea {...field} name="contact.address" maxLength={300} autoComplete="off" />}
              </Field>
              <Field
                label={text.note}
                note={optional}
                isWrong={isWrong("contact.note")}
                className="sm:col-span-2"
              >
                {(field) => <Textarea {...field} name="contact.note" maxLength={500} autoComplete="off" />}
              </Field>
            </div>
          </Part>

          <Part title={text.about}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label={text.channel} isWrong={isWrong("channel")}>
                {(field) => (
                  <Select {...field} name="channel" defaultValue="instagram">
                    {channels.map((channel) => (
                      <option key={channel} value={channel}>
                        {channelNames[locale][channel]}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label={text.step} isWrong={isWrong("step")}>
                {(field) => (
                  <Select {...field} name="step" defaultValue="confirmed">
                    {steps.map((step) => (
                      <option key={step} value={step}>
                        {stepNames[locale][step]}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label={text.currency} isWrong={isWrong("currency")}>
                {(field) => (
                  <Select
                    {...field}
                    value={currency}
                    onChange={({ currentTarget: { value } }) => {
                      setCurrency(value === "USD" ? "USD" : "EGP")
                      // 300 pounds are not 300 dollars, so nothing that was typed for the other currency stays.
                      setLines(lines.map((line) => ({ ...line, price: undefined })))
                      setDelivery("")
                      setPaid(undefined)
                    }}
                  >
                    {currencies.map((one) => (
                      <option key={one} value={one}>
                        {dashboardText[locale].currency[one]}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label={text.placedOn} isWrong={isWrong("placedOn")}>
                {(field) => (
                  <Input {...field} name="placedOn" type="date" max={today} defaultValue={today} required />
                )}
              </Field>
              <Field label={text.dueOn} note={optional} isWrong={isWrong("dueOn")}>
                {(field) => <Input {...field} name="dueOn" type="date" />}
              </Field>
              <Field label={text.delivery} note={optional} isWrong={isWrong("deliveryFee")}>
                {(field) => (
                  <Input
                    {...field}
                    name="deliveryFee"
                    inputMode="decimal"
                    autoComplete="off"
                    value={delivery}
                    onChange={({ currentTarget: { value } }) => setDelivery(value)}
                  />
                )}
              </Field>
            </div>
          </Part>

          <Part title={text.money}>
            <Checkbox
              label={text.isPaid}
              checked={isPaid}
              onChange={({ currentTarget: { checked } }) => setIsPaid(checked)}
            />
            {isPaid && <p className="ps-8 text-sm text-muted-foreground">{text.paidHint}</p>}
            {isPaid && (
              <div className="mt-3 grid gap-4 sm:grid-cols-3">
                <Field
                  label={`${text.amount} (${dashboardText[locale].currency[currency]})`}
                  isWrong={isWrong("paid.amount")}
                >
                  {(field) => (
                    <Input
                      {...field}
                      name="paid.amount"
                      inputMode="decimal"
                      autoComplete="off"
                      value={paid ?? (total > 0 ? priceForField(total) : "")}
                      onChange={({ currentTarget: { value } }) => setPaid(value)}
                    />
                  )}
                </Field>
                <Field label={text.method} isWrong={isWrong("paid.method")}>
                  {(field) => (
                    <Select {...field} name="paid.method" defaultValue="instapay">
                      {paymentMethods.map((method) => (
                        <option key={method} value={method}>
                          {methodNames[locale][method]}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label={text.reference} note={optional} isWrong={isWrong("paid.reference")}>
                  {(field) => <Input {...field} name="paid.reference" maxLength={60} autoComplete="off" />}
                </Field>
              </div>
            )}
          </Part>

          <p
            aria-live="polite"
            className="flex items-baseline justify-between gap-4 rounded-lg border-2 border-ochre bg-card px-4 py-3 sm:px-5"
          >
            <span className="font-medium">{text.total}</span>
            <span className="text-2xl font-semibold tabular-nums">
              {formatMoney(money(total, currency), locale)}
            </span>
          </p>
        </>
      )}
    </DoorForm>
  )
}
