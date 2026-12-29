import type { SignName } from "@/components/hieroglyphs/sign-shapes"
import type { pageNames } from "@/lib/site"

import type { customText } from "./text"

interface CustomService {
  readonly id: keyof typeof customText.en.services
  /** A hieroglyph that stands for this kind of work. */
  readonly sign: SignName
  /** The page that shows more. */
  readonly page?: keyof typeof pageNames.en
}

export const customServices: readonly CustomService[] = [
  { id: "certificates", sign: "papyrusRoll" },
  { id: "business", sign: "offeringTable" },
  { id: "schools", sign: "scribeTools" },
  { id: "personal", sign: "heart", page: "/name-in-hieroglyphs" },
]
