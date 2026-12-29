import { SignPicture } from "@/components/hieroglyphs/sign"
import { pictureOf, writeName } from "@/core/hieroglyphs"
import { cn } from "@/lib/utils"

/** Which sign stands for which letters of a name. */
export function SignList({ name, className }: { name: string; className?: string }) {
  return (
    <ol className={cn("grid gap-x-8 gap-y-2.5", className)}>
      {writeName(name).sounds.flatMap(({ letters, signs }, index) =>
        signs.map((sign) => (
          <li key={`${index} ${sign}`} className="flex items-center gap-3">
            <span className="flex h-9 w-12 shrink-0 items-center justify-center">
              <SignPicture name={sign} className="max-h-full max-w-full" />
            </span>
            <span>
              <span className="font-display text-xl">{letters.toUpperCase()}</span>
              <span className="ms-2 text-muted-foreground">{pictureOf[sign]}</span>
            </span>
          </li>
        )),
      )}
    </ol>
  )
}
