import type { ComponentProps } from "react"

import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { writeName } from "@/core/hieroglyphs"
import { siteText } from "@/lib/site"
import { useLocale } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

import { nameText } from "../text"
import { NameCartouche } from "./name-cartouche"
import { NameField } from "./name-field"

interface NameSheetProps extends ComponentProps<typeof PapyrusSheet> {
  name: string
  onNameChange: (name: string) => void
}

/** A sheet with a cartouche. It holds the name of the shop until the visitor writes another one. */
export function NameSheet({ name, onNameChange, className, children, ...props }: NameSheetProps) {
  const locale = useLocale()
  const hasSigns = writeName(name).sounds.length > 0
  return (
    <PapyrusSheet className={cn("flex flex-col items-center gap-6 p-7 md:p-9", className)} {...props}>
      <NameCartouche
        name={hasSigns ? name : siteText[locale].name}
        painting={hasSigns ? "asTyped" : "inOrder"}
        className="min-h-0 flex-1"
      />
      <div className="w-full">
        <NameField label={nameText[locale].writeYourName} value={name} onChange={onNameChange} />
        {children}
      </div>
    </PapyrusSheet>
  )
}
