import { Cartouche } from "@/components/hieroglyphs/cartouche"
import { pictureOf, writeName } from "@/core/hieroglyphs"

interface NameCartoucheProps {
  name: string
  painting: "inOrder" | "asTyped"
  className?: string
}

/** A name in a cartouche. Screen readers hear which signs it has. */
export function NameCartouche({ name, painting, className }: NameCartoucheProps) {
  const signs = writeName(name).sounds.flatMap((sound) => sound.signs)
  return (
    <>
      <p role="status" className="sr-only">
        {name} in hieroglyphs: {signs.map((sign) => pictureOf[sign]).join(", ")}
      </p>
      <Cartouche signs={signs} painting={painting} className={className} />
    </>
  )
}
