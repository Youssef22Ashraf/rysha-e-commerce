import { SignPicture } from "@/components/hieroglyphs/sign"
import { letterKey } from "@/core/hieroglyphs"

/** Every sign with the letters it stands for. */
export function LetterKey() {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {letterKey.map(({ sign, picture, latin, arabic }) => (
        <li key={sign}>
          <div className="flex h-18 items-end">
            <SignPicture name={sign} className="max-h-full max-w-28" />
          </div>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3 font-display text-xl">
            {latin.length > 0 ? <span>{latin.join(", ").toUpperCase()}</span> : null}
            {arabic.length > 0 ? (
              <span lang="ar" dir="rtl" className="font-arabic">
                {arabic.join("، ")}
              </span>
            ) : null}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{picture}</p>
        </li>
      ))}
    </ul>
  )
}
