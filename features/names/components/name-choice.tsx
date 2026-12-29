import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { writeName } from "@/core/hieroglyphs"
import { useText } from "@/lib/use-locale"

import { nameText } from "../text"
import { NameCartouche } from "./name-cartouche"
import { NameField } from "./name-field"
import { SignList } from "./sign-list"

interface NameChoiceProps {
  name: string
  onNameChange: (name: string) => void
}

/** A name for the cartouche of a piece, with a drawing of how it will read. */
export function NameChoice({ name, onNameChange }: NameChoiceProps) {
  const text = useText(nameText)
  return (
    <div>
      <NameField
        label={text.inCartouche}
        hint={name.trim() ? text.priceNote : text.whichLetters}
        value={name}
        onChange={onNameChange}
      />
      {writeName(name).sounds.length > 0 ? (
        <>
          <div className="mt-5 flex items-start gap-6">
            <PapyrusSheet strips={[4, 6]} seed={7} className="w-36 p-4 sm:w-44">
              <NameCartouche name={name} painting="asTyped" className="w-full" />
            </PapyrusSheet>
            {/* On a narrow phone the drawing gives way, so the words stay readable. */}
            <SignList name={name} className="flex-1" />
          </div>
          <p className="mt-5 text-sm text-muted-foreground">{text.onlyADrawing}</p>
        </>
      ) : null}
    </div>
  )
}
