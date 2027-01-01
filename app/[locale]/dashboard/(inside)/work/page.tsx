import type { Metadata } from "next"

import { Work } from "@/features/dashboard/work/components/work"
import { workText } from "@/features/dashboard/work/text"
import { getText } from "@/lib/get-locale"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(workText)).title }
}

export default function WorkPage() {
  return <Work />
}
