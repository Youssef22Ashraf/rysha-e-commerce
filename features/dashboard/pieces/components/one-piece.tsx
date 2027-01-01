import { notFound } from "next/navigation"

import { getLocale } from "@/lib/get-locale"

import { BackLink } from "../../components/back-link"
import { PageHead } from "../../components/page-head"
import { getPieceForm } from "../queries"
import { pieceFormText } from "../text"
import { PieceForm } from "./piece-form"

/** The form for a piece, or for a new one when the address ends in "new". */
export async function OnePiece({ id }: { id: string }) {
  const locale = await getLocale()
  const text = pieceFormText[locale]
  const { piece, categories } = await getPieceForm(id)
  if (!piece && id !== "new") notFound()
  return (
    <>
      <BackLink href="/dashboard/pieces">{text.backToList}</BackLink>
      <PageHead title={piece ? <bdi>{locale === "ar" ? piece.nameAr : piece.nameEn}</bdi> : text.newTitle} />
      <PieceForm
        // After somebody else changed it, the form starts again with the new state.
        key={piece?.version}
        piece={piece}
        categories={categories.map(({ id: categoryId, nameEn, nameAr }) => ({
          id: categoryId,
          name: locale === "ar" ? nameAr : nameEn,
        }))}
      />
    </>
  )
}
