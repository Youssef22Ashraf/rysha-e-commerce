import { Cartouche } from "@/components/hieroglyphs/cartouche"
import { writeName } from "@/core/hieroglyphs"
import { comma } from "@/core/locale"
import { useLocale } from "@/lib/use-locale"

import { nameText, signNames } from "../text"

interface NameCartoucheProps {
  name: string
  painting: "inOrder" | "asTyped"
  className?: string
}

/** A name in a cartouche. Screen readers hear which signs it has. */
export function NameCartouche({ name, painting, className }: NameCartoucheProps) {
  const locale = useLocale()
  const signs = writeName(name).sounds.flatMap((sound) => sound.signs)
  const pictures = signs.map((sign) => signNames[locale][sign]).join(comma[locale])
  return (
    <>
      <p role="status" className="sr-only">
        {nameText[locale].inHieroglyphs(name, pictures)}
      </p>
      <Cartouche signs={signs} painting={painting} className={className} />
    </>
  )
}
