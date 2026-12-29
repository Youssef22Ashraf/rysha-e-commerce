import { SignPicture } from "@/components/hieroglyphs/sign"
import type { SignName } from "@/components/hieroglyphs/sign-shapes"
import { getText } from "@/lib/get-locale"

import { careText } from "../care-text"

/** A hieroglyph that shows what each tip is about. */
const signs = {
  light: "sunshine",
  damp: "water",
  frame: "house",
  hands: "hand",
} as const satisfies Record<keyof typeof careText.en.tips, SignName>

/** How to look after a piece, for its page and for the questions and answers. */
export async function CareTips() {
  const { tips } = await getText(careText)
  return (
    <ul className="grid gap-x-12 gap-y-8 xl:grid-cols-2">
      {(Object.keys(signs) as (keyof typeof signs)[]).map((id) => (
        <li key={id} className="grid grid-cols-[4rem_1fr] items-center gap-5">
          <SignPicture name={signs[id]} className="max-h-14 w-full" />
          <p className="text-lg text-pretty">{tips[id]}</p>
        </li>
      ))}
    </ul>
  )
}
