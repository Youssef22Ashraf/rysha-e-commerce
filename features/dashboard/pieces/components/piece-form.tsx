"use client"

import { Plus, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox, Field, Input, Select } from "@/components/ui/field"
import { priceForField } from "@/core/typed-number"
import { addressIn } from "@/lib/pages"
import { useLocale } from "@/lib/use-locale"

import { DoorForm } from "../../components/door-form"
import type { TypedForm } from "../../components/typed-form"
import { savePiece } from "../actions"
import type { PieceRow } from "../queries"
import { pieceFormText, piecesText } from "../text"

interface SizeRow {
  readonly key: number
  /** Missing for a size that was added just now. */
  readonly size?: PieceRow["sizes"][number]
}

interface PieceFormProps {
  piece: PieceRow | undefined
  categories: readonly { readonly id: string; readonly name: string }[]
}

/** A piece with all its sizes and prices, saved together. */
export function PieceForm({ piece, categories }: PieceFormProps) {
  const locale = useLocale()
  const text = pieceFormText[locale]
  const words = piecesText[locale]
  const router = useRouter()
  const nextKey = useRef(piece?.sizes.length ?? 1)
  const [rows, setRows] = useState<readonly SizeRow[]>(
    piece ? piece.sizes.map((size, key) => ({ key, size })) : [{ key: 0 }],
  )

  const readSize = (typed: TypedForm, { size }: SizeRow, index: number) => ({
    id: size?.id ?? null,
    widthCm: typed.count(`sizes.${index}.widthCm`),
    heightCm: typed.count(`sizes.${index}.heightCm`),
    priceEgp: typed.optionalPrice(`sizes.${index}.priceEgp`),
    priceUsd: typed.optionalPrice(`sizes.${index}.priceUsd`),
    active: typed.isChecked(`sizes.${index}.active`),
  })

  return (
    <DoorForm
      door={savePiece}
      submit={text.save}
      success={text.saved}
      onDone={() => router.push(addressIn(locale, "/dashboard/pieces"))}
      className="max-w-4xl space-y-4"
      read={(typed) => ({
        id: piece?.id ?? null,
        version: piece?.version ?? 0,
        categoryId: typed.text("categoryId"),
        nameEn: typed.text("nameEn"),
        nameAr: typed.text("nameAr"),
        takesName: typed.isChecked("takesName"),
        active: typed.isChecked("active"),
        sizes: rows.map((row, index) => readSize(typed, row, index)),
      })}
    >
      {(isWrong) => (
        <>
          <section className="rounded-lg border bg-card p-4 sm:p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={words.nameEn} isWrong={isWrong("nameEn")}>
                {(field) => (
                  <Input
                    {...field}
                    name="nameEn"
                    dir="ltr"
                    maxLength={80}
                    autoComplete="off"
                    required
                    defaultValue={piece?.nameEn}
                  />
                )}
              </Field>
              <Field label={words.nameAr} isWrong={isWrong("nameAr")}>
                {(field) => (
                  <Input
                    {...field}
                    name="nameAr"
                    dir="rtl"
                    lang="ar"
                    maxLength={80}
                    autoComplete="off"
                    required
                    defaultValue={piece?.nameAr}
                  />
                )}
              </Field>
              <Field label={text.category} isWrong={isWrong("categoryId")}>
                {(field) => (
                  <Select {...field} name="categoryId" defaultValue={piece?.categoryId}>
                    {categories.map(({ id, name }) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
            <div className="mt-3">
              <Checkbox name="takesName" defaultChecked={piece?.takesName ?? false} label={text.takesName} />
              <Checkbox name="active" defaultChecked={piece?.active ?? true} label={words.offered} />
            </div>
          </section>
          <section aria-labelledby="sizes" className="rounded-lg border bg-card p-4 sm:p-5">
            <h2 id="sizes">{text.sizes}</h2>
            <p className="mt-1 mb-4 max-w-prose text-sm text-muted-foreground">{text.sizesText}</p>
            <div className="space-y-3">
              {rows.map(({ key, size }, index) => (
                <fieldset key={key} className="rounded-md border bg-background p-4">
                  <legend className="sr-only">{text.sizeNumber(index + 1)}</legend>
                  <div className="grid grid-cols-2 items-end gap-4 lg:grid-cols-[repeat(4,minmax(0,1fr))_7.5rem]">
                    {(["widthCm", "heightCm"] as const).map((side) => (
                      <Field
                        key={side}
                        label={side === "widthCm" ? text.width : text.height}
                        isWrong={isWrong(`sizes.${index}.${side}`)}
                      >
                        {(field) => (
                          <Input
                            {...field}
                            name={`sizes.${index}.${side}`}
                            inputMode="numeric"
                            autoComplete="off"
                            defaultValue={size?.[side]}
                          />
                        )}
                      </Field>
                    ))}
                    {(["priceEgp", "priceUsd"] as const).map((price) => (
                      <Field key={price} label={text[price]} isWrong={isWrong(`sizes.${index}.${price}`)}>
                        {(field) => (
                          <Input
                            {...field}
                            name={`sizes.${index}.${price}`}
                            inputMode="decimal"
                            autoComplete="off"
                            defaultValue={size?.[price] ? priceForField(size[price]) : ""}
                          />
                        )}
                      </Field>
                    ))}
                    <div className="flex items-center justify-between gap-2 max-lg:col-span-2">
                      <Checkbox
                        name={`sizes.${index}.active`}
                        defaultChecked={size?.active ?? true}
                        label={text.sizeOffered}
                      />
                      {!size && rows.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`${text.remove}: ${text.sizeNumber(index + 1)}`}
                          title={text.remove}
                          onClick={() => setRows(rows.filter((row) => row.key !== key))}
                        >
                          <X aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  </div>
                </fieldset>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={() => setRows([...rows, { key: nextKey.current++ }])}
            >
              <Plus aria-hidden="true" />
              {text.addSize}
            </Button>
          </section>
        </>
      )}
    </DoorForm>
  )
}
