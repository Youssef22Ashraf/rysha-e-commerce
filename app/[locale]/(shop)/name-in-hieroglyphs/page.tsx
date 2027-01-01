import type { Metadata } from "next"

import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { getCartouchePiece } from "@/features/catalog/queries"
import { LetterKey } from "@/features/names/components/letter-key"
import { NameWriter } from "@/features/names/components/name-writer"
import { getText } from "@/lib/get-locale"
import { pageMetadata } from "@/lib/metadata"

import { namePageText } from "./text"

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = await getText(namePageText)
  return pageMetadata("/name-in-hieroglyphs", { title, description })
}

export default async function NameInHieroglyphsPage() {
  const text = await getText(namePageText)
  const piece = await getCartouchePiece()
  return (
    <div className="page-width space-y-24 py-14 md:space-y-32 md:py-20">
      <div className="grid gap-x-20 gap-y-12 lg:grid-cols-[1fr_27rem] lg:grid-rows-[auto_1fr]">
        <div>
          <h1>{text.title}</h1>
          <p className="mt-6 max-w-prose text-lg text-muted-foreground">{text.intro}</p>
        </div>
        <NameWriter pieceSlug={piece?.slug} />
      </div>

      <section aria-labelledby="letters">
        <h2 id="letters">{text.letterKey}</h2>
        <ul className="mt-8 mb-12 grid gap-x-16 gap-y-5 text-lg text-muted-foreground md:grid-cols-2">
          {[text.sounds, text.vowels, text.direction, text.cartouche].map((fact) => (
            <li key={fact} className="max-w-prose">
              {fact}
            </li>
          ))}
        </ul>
        <PapyrusSheet strips={[14, 12]} seed={9} className="px-7 py-12 md:px-14 md:py-16">
          <LetterKey />
        </PapyrusSheet>
      </section>
    </div>
  )
}
