import { SignPicture } from "@/components/hieroglyphs/sign"
import { writeName } from "@/core/hieroglyphs"
import { useText } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

import { signNames } from "../text"

/** Which sign stands for which letters of a name. */
export function SignList({ name, className }: { name: string; className?: string }) {
  const names = useText(signNames)
  return (
    <ol className={cn("grid gap-x-8 gap-y-2.5", className)}>
      {writeName(name).sounds.flatMap(({ letters, signs }, index) =>
        signs.map((sign) => (
          <li key={`${index} ${sign}`} className="flex items-center gap-3">
            <span className="flex h-9 w-12 shrink-0 items-center justify-center">
              <SignPicture name={sign} className="max-h-full max-w-full" />
            </span>
            <span>
              <span className="font-display text-xl">{letters.toUpperCase()}</span>{" "}
              <span className="ms-1 text-muted-foreground">{names[sign]}</span>
            </span>
          </li>
        )),
      )}
    </ol>
  )
}
