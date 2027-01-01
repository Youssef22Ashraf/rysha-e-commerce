import Image from "next/image"
import type { ReactNode } from "react"

import { LanguageLink } from "@/components/layout/language-link"
import { Link } from "@/components/link"
import { sharedText } from "@/components/text"
import type { Role } from "@/core/permissions"
import { getLocale } from "@/lib/get-locale"
import { siteText } from "@/lib/site"
import emblem from "@/public/images/rysha-emblem.svg"

import { dashboardText, roleNames } from "../text"
import { DashboardMenu, DashboardTools, MobileDashboardMenu } from "./menu"

interface FrameProps {
  person: { readonly name: string; readonly role: Role }
  /** The orders and the money are invented. Every page says so. */
  isExample: boolean
  children: ReactNode
}

/** The menu beside every page of the dashboard, or above it on a phone. */
export async function DashboardFrame({ person, isExample, children }: FrameProps) {
  const locale = await getLocale()
  const text = dashboardText[locale]
  return (
    <div className="flex grow flex-col dense lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <a
        href="#content"
        className="sr-only z-50 rounded-md bg-ochre px-4 py-3 font-medium text-black focus:not-sr-only focus:absolute focus:start-3 focus:top-3"
      >
        {sharedText[locale].skipToContent}
      </a>

      <header className="sticky top-0 z-40 on-maroon lg:hidden">
        <div className="flex h-16 items-center gap-2 px-4">
          <MobileDashboardMenu role={person.role} />
          <span className="flex items-center gap-2.5 font-display text-lg">
            <Image src={emblem} alt="" className="h-10 w-auto" />
            {text.dashboard}
          </span>
          <div className="ms-auto">
            <LanguageLink />
          </div>
        </div>
      </header>

      <div className="on-maroon max-lg:hidden">
        <div className="sticky top-0 flex h-dvh flex-col gap-6 overflow-y-auto px-3 py-5">
          <div className="flex items-center gap-3 px-3">
            <Image src={emblem} alt="" loading="eager" className="h-14 w-auto" />
            <span className="font-display text-xl">{siteText[locale].name}</span>
            <span className="ms-auto -me-2">
              <LanguageLink />
            </span>
          </div>
          <DashboardMenu role={person.role} />
          <div className="mt-auto border-t pt-4">
            <DashboardTools />
            <Link href="/dashboard/account" className="mt-3 block rounded-md px-4 py-2 hover:bg-accent">
              <span className="block truncate font-medium">
                <bdi>{person.name}</bdi>
              </span>
              <span className="text-sm text-muted-foreground">{roleNames[locale][person.role].name}</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="flex min-w-0 grow flex-col">
        {isExample && (
          <p className="bg-ochre px-4 py-2 text-center text-sm font-medium text-black md:px-8">
            {text.example}
          </p>
        )}
        <main id="content" className="mx-auto w-full max-w-360 grow px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
