import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { Entrance } from "@/features/dashboard/account/components/entrance"
import { SignInForm } from "@/features/dashboard/account/components/sign-in-form"
import { getEntrance } from "@/features/dashboard/account/queries"
import { isDashboardPage } from "@/features/dashboard/account/sign-in-client"
import { accountText } from "@/features/dashboard/account/text"
import { getLocale, getText } from "@/lib/get-locale"
import { addressIn } from "@/lib/pages"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(accountText)).signIn }
}

export default async function SignInPage({ searchParams }: PageProps<"/[locale]/dashboard/sign-in">) {
  const { next } = await searchParams
  const target = typeof next === "string" && isDashboardPage(next) ? next : "/dashboard"
  const locale = await getLocale()
  const { state } = await getEntrance()
  if (state === "inside") redirect(addressIn(locale, target))
  const text = accountText[locale]
  return (
    <Entrance title={text.signIn} text={text.signInText}>
      <SignInForm next={target} />
    </Entrance>
  )
}
