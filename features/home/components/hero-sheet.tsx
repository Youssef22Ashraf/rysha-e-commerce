"use client"

import Form from "next/form"
import Link from "next/link"
import { useState } from "react"

import { writeName } from "@/core/hieroglyphs"
import { NameSheet } from "@/features/names/components/name-sheet"
import { namedPiecePage, signsPage } from "@/features/names/name-links"
import { useHydrated } from "@/lib/use-hydrated"

export function HeroSheet({ pieceSlug }: { pieceSlug?: string }) {
  const isReady = useHydrated()
  const [name, setName] = useState("")
  return (
    // The Enter key leads to the page that explains the signs.
    <Form action="/name-in-hieroglyphs" className="contents">
      <NameSheet
        name={name}
        onNameChange={setName}
        isLaid
        inert={!isReady}
        strips={[9, 12]}
        seed={4}
        className="-mb-20 h-144 lg:h-160"
      >
        <p className="mt-3 flex min-h-8 flex-wrap items-center justify-between gap-x-6">
          {writeName(name).sounds.length > 0 ? (
            <>
              <Link href={signsPage(name)} className="py-1 font-medium text-link">
                Explain the signs
              </Link>
              {pieceSlug ? (
                <Link href={namedPiecePage(pieceSlug, name)} className="py-1 font-medium text-link">
                  Order on papyrus
                </Link>
              ) : null}
            </>
          ) : (
            "Rysha is the Arabic word for feather."
          )}
        </p>
      </NameSheet>
    </Form>
  )
}
