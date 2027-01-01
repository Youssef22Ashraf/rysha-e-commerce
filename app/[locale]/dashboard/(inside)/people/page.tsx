import type { Metadata } from "next"

import { People } from "@/features/dashboard/people/components/people"
import { peopleText } from "@/features/dashboard/people/text"
import { getText } from "@/lib/get-locale"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(peopleText)).title }
}

export default function PeoplePage() {
  return <People />
}
