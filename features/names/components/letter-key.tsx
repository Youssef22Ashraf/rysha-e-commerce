import { SignPicture } from "@/components/hieroglyphs/sign"
import { letterKey } from "@/core/hieroglyphs"
import { comma } from "@/core/locale"
import { getText } from "@/lib/get-locale"

import { signNames } from "../text"

/** Every sign with the letters it stands for. */
export async function LetterKey() {
  const names = await getText(signNames)
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {letterKey.map(({ sign, latin, arabic }) => (
        <li key={sign}>
          <div className="flex h-18 items-end">
            <SignPicture name={sign} className="max-h-full max-w-28" />
          </div>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3 font-display text-xl">
            {latin.length > 0 ? (
              <span lang="en" dir="ltr" className="rtl:order-last">
                {latin.join(comma.en).toUpperCase()}
              </span>
            ) : null}
            {arabic.length > 0 ? (
              <span lang="ar" dir="rtl">
                {arabic.join(comma.ar)}
              </span>
            ) : null}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{names[sign]}</p>
        </li>
      ))}
    </ul>
  )
}
