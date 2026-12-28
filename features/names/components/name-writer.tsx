"use client"

import Link from "next/link"
import { Suspense, useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { writeName } from "@/core/hieroglyphs"
import { changeAddress } from "@/lib/address"
import { site } from "@/lib/site"
import { useHydrated } from "@/lib/use-hydrated"

import { namedPiecePage } from "../name-links"
import { useNameFromAddress } from "../use-name-from-address"
import { NameSheet } from "./name-sheet"
import { SignList } from "./sign-list"

interface NameWriterProps {
  /** The piece on which the name can be ordered. */
  pieceSlug?: string
}

/** The sheet to write on, and next to it what every sign means. Both are parts of the grid around them. */
export function NameWriter(props: NameWriterProps) {
  return (
    <Suspense fallback={<Writer {...props} />}>
      <WriterWithAddress {...props} />
    </Suspense>
  )
}

function WriterWithAddress(props: NameWriterProps) {
  return <Writer {...props} nameInAddress={useNameFromAddress()} />
}

const TYPING_PAUSE = 400

function Writer({ pieceSlug, nameInAddress = "" }: NameWriterProps & { nameInAddress?: string }) {
  const isReady = useHydrated()
  const [name, setName] = useState(nameInAddress)
  const hasSigns = writeName(name).sounds.length > 0

  // The address follows the name, so the page can be shared and saved.
  useEffect(() => {
    if (name.trim() === nameInAddress) return
    const timer = setTimeout(() => changeAddress("name", name.trim()), TYPING_PAUSE)
    return () => clearTimeout(timer)
  }, [name, nameInAddress])

  return (
    <>
      <NameSheet
        name={name}
        onNameChange={setName}
        inert={!isReady}
        strips={[9, 13]}
        seed={4}
        className="h-152 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-168"
      />
      <div>
        <h2 className="mb-6 text-2xl">
          <bdi>{hasSigns ? name : site.name}</bdi>, sign by sign
        </h2>
        <SignList name={hasSigns ? name : site.name} className="sm:grid-cols-2" />
        {hasSigns && pieceSlug ? (
          <Button asChild size="lg" className="mt-10">
            <Link href={namedPiecePage(pieceSlug, name)}>Order this name on papyrus</Link>
          </Button>
        ) : null}
      </div>
    </>
  )
}
