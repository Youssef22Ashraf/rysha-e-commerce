import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { Entrance } from "@/features/dashboard/account/components/entrance"
import { TwoStepsForm } from "@/features/dashboard/account/components/two-steps-form"
import { getEntrance } from "@/features/dashboard/account/queries"
import { accountText } from "@/features/dashboard/account/text"
import { getLocale, getText } from "@/lib/get-locale"
import { addressIn } from "@/lib/pages"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(accountText)).secondStep }
}

export default async function TwoStepsPage() {
  const locale = await getLocale()
  const { state, hasTwoSteps } = await getEntrance()
  if (state === "stranger" || (state === "half" && hasTwoSteps)) {
    redirect(addressIn(locale, "/dashboard/sign-in"))
  }
  if (hasTwoSteps) redirect(addressIn(locale, "/dashboard"))
  const text = accountText[locale]
  return (
    <Entrance title={text.secondStep} text={text.secondStepText}>
      {/* Somebody who is inside without the second step is on the computer of the developer. */}
      <TwoStepsForm canWait={state === "inside"} />
    </Entrance>
  )
}
