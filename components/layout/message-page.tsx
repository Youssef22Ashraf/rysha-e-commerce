import type { ReactNode } from "react"

import { SignPicture } from "@/components/hieroglyphs/sign"
import type { SignName } from "@/components/hieroglyphs/sign-shapes"
import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"

interface MessagePageProps {
  sign: SignName
  title: string
  text: ReactNode
  /** What the visitor can do next. */
  children: ReactNode
}

/** A page with one short message, written on a sheet. */
export function MessagePage({ sign, title, text, children }: MessagePageProps) {
  return (
    <div className="page-width py-14 md:py-20">
      <PapyrusSheet strips={[9, 6]} seed={12} className="mx-auto max-w-3xl px-5 py-12 md:px-16 md:py-16">
        <SignPicture name={sign} className="h-16 max-w-36" />
        <h1 className="mt-8">{title}</h1>
        <p className="mt-5 max-w-prose text-lg">{text}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">{children}</div>
      </PapyrusSheet>
    </div>
  )
}
