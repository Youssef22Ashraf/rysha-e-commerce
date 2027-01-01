"use client"

import { Checkbox, Field, Input } from "@/components/ui/field"
import { useLocale } from "@/lib/use-locale"

import { DoorForm } from "../../components/door-form"
import { Opener } from "../../components/opener"
import { dashboardText } from "../../text"
import { saveCategory } from "../actions"
import type { Category } from "../queries"
import { piecesText } from "../text"

/** Changes a category, or adds one. */
export function CategoryForm({ category }: { category?: Category }) {
  const locale = useLocale()
  const text = piecesText[locale]
  return (
    <Opener
      label={category ? text.change : text.addCategory}
      about={category && (locale === "ar" ? category.nameAr : category.nameEn)}
      size="sm"
      variant={category ? "ghost" : "outline"}
    >
      {(close) => (
        <DoorForm
          door={saveCategory}
          read={(typed) => ({
            id: category?.id ?? null,
            nameEn: typed.text("nameEn"),
            nameAr: typed.text("nameAr"),
            active: typed.isChecked("active"),
          })}
          submit={dashboardText[locale].save}
          success={text.categorySaved}
          onDone={close}
          onCancel={close}
          className="rounded-md border bg-background p-4"
        >
          {(isWrong) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={text.nameEn} isWrong={isWrong("nameEn")}>
                  {(field) => (
                    <Input
                      {...field}
                      name="nameEn"
                      dir="ltr"
                      maxLength={80}
                      autoComplete="off"
                      autoFocus
                      required
                      defaultValue={category?.nameEn}
                    />
                  )}
                </Field>
                <Field label={text.nameAr} isWrong={isWrong("nameAr")}>
                  {(field) => (
                    <Input
                      {...field}
                      name="nameAr"
                      dir="rtl"
                      lang="ar"
                      maxLength={80}
                      autoComplete="off"
                      required
                      defaultValue={category?.nameAr}
                    />
                  )}
                </Field>
              </div>
              <Checkbox name="active" defaultChecked={category?.active ?? true} label={text.offered} />
            </>
          )}
        </DoorForm>
      )}
    </Opener>
  )
}
