import type { Metadata } from "next"

import { Entrance } from "@/features/dashboard/account/components/entrance"
import { WelcomeForm } from "@/features/dashboard/account/components/welcome-form"
import { accountText } from "@/features/dashboard/account/text"
import { getText } from "@/lib/get-locale"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(accountText)).welcome, referrer: "no-referrer" }
}

export default async function WelcomePage() {
  const text = await getText(accountText)
  return (
    <Entrance title={text.welcome} text={text.welcomeText}>
      <WelcomeForm />
    </Entrance>
  )
}
