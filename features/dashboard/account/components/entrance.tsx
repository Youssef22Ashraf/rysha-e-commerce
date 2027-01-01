import Image from "next/image"
import type { ReactNode } from "react"

import { LanguageLink } from "@/components/layout/language-link"
import { ThemeButton } from "@/components/layout/theme-button"
import { Link } from "@/components/link"
import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { getText } from "@/lib/get-locale"
import { siteText } from "@/lib/site"
import logo from "@/public/images/rysha-logo-on-maroon.svg"

interface EntranceProps {
  title: string
  text?: string
  children: ReactNode
}

/** The pages before somebody is inside: a sheet of papyrus on the maroon of the shop. */
export async function Entrance({ title, text, children }: EntranceProps) {
  const { name } = await getText(siteText)
  return (
    <div className="flex grow flex-col on-maroon dense">
      <header className="flex items-center justify-between gap-4 px-4 py-4 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <Image src={logo} alt="" loading="eager" className="h-14 w-auto" />
          <span className="font-display text-xl">{name}</span>
        </Link>
        <div className="flex items-center">
          <ThemeButton isIcon />
          <LanguageLink />
        </div>
      </header>
      <main id="content" className="flex grow items-start justify-center px-4 pt-6 pb-16 sm:items-center">
        <PapyrusSheet strips={[6, 8]} seed={7} className="w-full max-w-md px-6 py-8 sm:px-10 sm:py-10">
          <h1>{title}</h1>
          {text && <p className="mt-2">{text}</p>}
          <div className="mt-6">{children}</div>
        </PapyrusSheet>
      </main>
    </div>
  )
}
