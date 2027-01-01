import { dayOf } from "@/core/period"
import { countries } from "@/core/places"
import { countryName } from "@/lib/format"
import { getLocale } from "@/lib/get-locale"

import { PageHead } from "../../components/page-head"
import { getOrderChoices } from "../queries"
import { newOrderText } from "../text"
import { NewOrderForm } from "./new-order-form"

export async function NewOrder() {
  const locale = await getLocale()
  const { pieces, categories } = await getOrderChoices()
  const isArabic = locale === "ar"
  const named = countries
    .map((code) => ({ code, name: countryName(code, locale) }))
    .toSorted((a, b) => a.name.localeCompare(b.name, locale))
  return (
    <>
      <PageHead title={newOrderText[locale].title} text={newOrderText[locale].text} />
      <NewOrderForm
        pieces={pieces.map(({ id, nameEn, nameAr, takesName, sizes }) => ({
          id,
          name: isArabic ? nameAr : nameEn,
          takesName,
          sizes,
        }))}
        categories={categories.map(({ id, nameEn, nameAr }) => ({ id, name: isArabic ? nameAr : nameEn }))}
        countries={[
          ...named.filter(({ code }) => code === "EG"),
          ...named.filter(({ code }) => code !== "EG"),
        ]}
        today={dayOf(new Date())}
      />
    </>
  )
}
