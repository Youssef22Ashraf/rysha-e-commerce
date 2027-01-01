import type { Metadata } from "next"

import { Pieces } from "@/features/dashboard/pieces/components/pieces"
import { piecesText } from "@/features/dashboard/pieces/text"
import { getText } from "@/lib/get-locale"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(piecesText)).title }
}

export default async function PiecesPage({ searchParams }: PageProps<"/[locale]/dashboard/pieces">) {
  return <Pieces choices={await searchParams} />
}
