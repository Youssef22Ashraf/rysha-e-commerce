import type { Metadata } from "next"

import { OnePiece } from "@/features/dashboard/pieces/components/one-piece"
import { piecesText } from "@/features/dashboard/pieces/text"
import { getText } from "@/lib/get-locale"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(piecesText)).title }
}

export default async function PiecePage({ params }: PageProps<"/[locale]/dashboard/pieces/[id]">) {
  return <OnePiece id={(await params).id} />
}
