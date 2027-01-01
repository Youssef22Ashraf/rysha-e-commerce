"use client"

import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, Input, Select } from "@/components/ui/field"
import { formatMoney, money } from "@/core/money"
import type { Papyrus } from "@/core/product"
import { priceForField, readCount, readPrice } from "@/core/typed-number"
import { formatCount } from "@/lib/format"
import { useLocale } from "@/lib/use-locale"

import type { ShopCurrency } from "../../filters"
import { dashboardText } from "../../text"
import { newOrderText } from "../text"

interface Size {
  readonly id: string
  readonly widthCm: number
  readonly heightCm: number
  readonly priceEgp: number | null
  readonly priceUsd: number | null
  /** Null when this size is made for each order. */
  readonly available: number | null
}

export interface PieceChoice {
  readonly id: string
  readonly name: string
  readonly takesName: boolean
  readonly sizes: readonly Size[]
}

export interface CategoryChoice {
  readonly id: string
  readonly name: string
}

/** One thing in the form, as it was typed. */
export interface TypedLine {
  readonly key: number
  readonly kind: "piece" | "custom"
  readonly pieceId: string
  readonly sizeId: string
  readonly papyrus: Papyrus
  readonly quantity: string
  /** Undefined as long as nobody changed the price of the list. */
  readonly price: string | undefined
}

export const emptyLine = (key: number, kind: TypedLine["kind"]): TypedLine => ({
  key,
  kind,
  pieceId: "",
  sizeId: "",
  papyrus: "natural",
  quantity: "1",
  price: undefined,
})

export const sizeOf = (line: TypedLine, pieces: readonly PieceChoice[]): Size | undefined =>
  pieces.find(({ id }) => id === line.pieceId)?.sizes.find(({ id }) => id === line.sizeId)

/** What stands in the price field: the typed price, or else the price of the list. */
function shownPrice(line: TypedLine, pieces: readonly PieceChoice[], currency: ShopCurrency): string {
  if (line.price !== undefined) return line.price
  const size = sizeOf(line, pieces)
  const price = currency === "EGP" ? size?.priceEgp : size?.priceUsd
  return price ? priceForField(price) : ""
}

/** The sum of one line. It counts as nothing until everything is typed. */
export const totalOf = (line: TypedLine, pieces: readonly PieceChoice[], currency: ShopCurrency): number =>
  (readPrice(shownPrice(line, pieces, currency)) ?? 0) * (readCount(line.quantity) ?? 0)

interface OrderLineProps {
  line: TypedLine
  index: number
  pieces: readonly PieceChoice[]
  categories: readonly CategoryChoice[]
  currency: ShopCurrency
  isWrong: (field: string) => boolean
  onChange: (change: Partial<TypedLine>) => void
  /** Missing when it is the only line. */
  onRemove?: () => void
}

/** A piece from the shop, or something that is made only for this customer. */
export function OrderLine(props: OrderLineProps) {
  const { line, index, pieces, currency, isWrong, onChange, onRemove } = props
  const locale = useLocale()
  const text = newOrderText[locale]
  const size = sizeOf(line, pieces)
  const hasNoPrice = size && (currency === "EGP" ? size.priceEgp : size.priceUsd) === null
  const total = totalOf(line, pieces, currency)
  const field = (name: string) => `lines.${index}.${name}`
  return (
    <fieldset className="rounded-md border bg-background p-4">
      <legend className="sr-only">{text.lineNumber(index + 1)}</legend>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {line.kind === "piece" ? <PieceFields {...props} /> : <CustomFields {...props} />}
        <Field label={text.quantity} isWrong={isWrong(field("quantity"))} className="lg:col-span-2">
          {(control) => (
            <Input
              {...control}
              name={field("quantity")}
              inputMode="numeric"
              autoComplete="off"
              value={line.quantity}
              onChange={({ currentTarget: { value } }) => onChange({ quantity: value })}
            />
          )}
        </Field>
        <Field
          label={`${text.price} (${dashboardText[locale].currency[currency]})`}
          hint={hasNoPrice && line.price === undefined ? text.noPrice : undefined}
          isWrong={isWrong(field("unitPrice"))}
          className="lg:col-span-2"
        >
          {(control) => (
            <Input
              {...control}
              name={field("unitPrice")}
              inputMode="decimal"
              autoComplete="off"
              value={shownPrice(line, pieces, currency)}
              onChange={({ currentTarget: { value } }) => onChange({ price: value })}
            />
          )}
        </Field>
        <div className="flex items-end justify-between gap-3 max-lg:sm:col-span-2 lg:col-span-2">
          <p className="pb-2.5 text-lg font-semibold tabular-nums">
            {formatMoney(money(total, currency), locale)}
          </p>
          {onRemove && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`${text.remove}: ${text.lineNumber(index + 1)}`}
              title={text.remove}
              onClick={onRemove}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </fieldset>
  )
}

function PieceFields({ line, index, pieces, isWrong, onChange }: OrderLineProps) {
  const locale = useLocale()
  const text = newOrderText[locale]
  const piece = pieces.find(({ id }) => id === line.pieceId)
  return (
    <>
      <Field label={text.piece} isWrong={isWrong(`lines.${index}.pieceId`)} className="lg:col-span-3">
        {(control) => (
          <Select
            {...control}
            value={line.pieceId}
            onChange={({ currentTarget: { value } }) => {
              const sizes = pieces.find(({ id }) => id === value)?.sizes ?? []
              // With one size there is nothing to choose.
              onChange({
                pieceId: value,
                sizeId: sizes.length === 1 ? (sizes[0]?.id ?? "") : "",
                price: undefined,
              })
            }}
          >
            <option value="" disabled>
              {text.choosePiece}
            </option>
            {pieces.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label={text.size} isWrong={isWrong(`lines.${index}.sizeId`)} className="lg:col-span-3">
        {(control) => (
          <Select
            {...control}
            value={line.sizeId}
            disabled={!piece}
            onChange={({ currentTarget: { value } }) => onChange({ sizeId: value, price: undefined })}
          >
            <option value="" disabled>
              {text.chooseSize}
            </option>
            {piece?.sizes.map(({ id, widthCm, heightCm, available }) => (
              <option key={id} value={id}>
                {text.sizeName(widthCm, heightCm)}
                {available !== null && ` (${text.shelf(formatCount(available, locale))})`}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field
        label={text.papyrus}
        className={piece?.takesName ? "lg:col-span-3" : "sm:col-span-2 lg:col-span-6"}
      >
        {(control) => (
          <Select
            {...control}
            value={line.papyrus}
            onChange={({ currentTarget: { value } }) =>
              onChange({ papyrus: value === "aged" ? "aged" : "natural" })
            }
          >
            <option value="natural">{text.papyrusNames.natural}</option>
            <option value="aged">{text.papyrusNames.aged}</option>
          </Select>
        )}
      </Field>
      {piece?.takesName && (
        <Field
          label={text.nameInside}
          note={dashboardText[locale].optional}
          isWrong={isWrong(`lines.${index}.cartoucheName`)}
          className="lg:col-span-3"
        >
          {(control) => (
            <Input {...control} name={`lines.${index}.cartoucheName`} maxLength={40} autoComplete="off" />
          )}
        </Field>
      )}
    </>
  )
}

function CustomFields({ index, categories, isWrong }: OrderLineProps) {
  const text = newOrderText[useLocale()]
  return (
    <>
      <Field
        label={text.customTitle}
        hint={text.customHint}
        isWrong={isWrong(`lines.${index}.title`)}
        className="lg:col-span-3"
      >
        {(control) => (
          <Input {...control} name={`lines.${index}.title`} maxLength={120} autoComplete="off" required />
        )}
      </Field>
      <Field label={text.category} isWrong={isWrong(`lines.${index}.categoryId`)} className="lg:col-span-3">
        {(control) => (
          <Select {...control} name={`lines.${index}.categoryId`}>
            {categories.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
        )}
      </Field>
    </>
  )
}
