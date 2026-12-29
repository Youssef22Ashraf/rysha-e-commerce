import type { Metadata } from "next"

import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { getCartouchePiece } from "@/features/catalog/queries"
import { LetterKey } from "@/features/names/components/letter-key"
import { NameWriter } from "@/features/names/components/name-writer"

export const metadata: Metadata = {
  title: "Your name in hieroglyphs",
  description:
    "Write a name in English or Arabic letters, see it in hieroglyphs, and order it on papyrus, painted by hand in Egypt.",
}

const facts = [
  "Every sign stands for a sound. That is why SH is one sign, and why a doubled letter is written once.",
  "The scribes of ancient Egypt did not write vowels. For those, our key uses signs that sound close to them.",
  "Read a name from the top down. Signs that stand side by side read from left to right.",
  "The loop of rope around a name is a cartouche. In ancient Egypt it held the name of a king or a queen.",
]

export default async function NameInHieroglyphsPage() {
  const piece = await getCartouchePiece()
  return (
    <div className="page-width space-y-24 py-14 md:space-y-32 md:py-20">
      <div className="grid gap-x-20 gap-y-12 lg:grid-cols-[1fr_27rem] lg:grid-rows-[auto_1fr]">
        <div>
          <h1>Your name in hieroglyphs</h1>
          <p className="mt-6 max-w-prose text-lg text-muted-foreground">
            Write a name on the sheet and watch it appear in signs. We can paint it on papyrus for you, by
            hand.
          </p>
        </div>
        <NameWriter pieceSlug={piece?.slug} />
      </div>

      <section aria-labelledby="letters">
        <h2 id="letters">The letter key of our workshop</h2>
        <ul className="mt-8 mb-12 grid gap-x-16 gap-y-5 text-lg text-muted-foreground md:grid-cols-2">
          {facts.map((fact) => (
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
