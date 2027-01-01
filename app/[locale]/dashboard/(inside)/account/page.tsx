import type { Metadata } from "next"

import { MyAccount } from "@/features/dashboard/account/components/my-account"
import { accountText } from "@/features/dashboard/account/text"
import { getText } from "@/lib/get-locale"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(accountText)).account }
}

export default function AccountPage() {
  return <MyAccount />
}
