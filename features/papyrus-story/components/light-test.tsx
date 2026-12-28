"use client"

import { useState } from "react"

import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useHydrated } from "@/lib/use-hydrated"

import styles from "./light-test.module.css"

const sheets = [
  { before: "One sheet", after: "Banana leaf", clue: "The lines run one way.", strips: [1, 0], seed: 6 },
  { before: "Another sheet", after: "Papyrus", clue: "Two layers of strips cross.", strips: [6, 8], seed: 3 },
] as const

/** Two sheets look alike until light shines through them. */
export function LightTest() {
  const isReady = useHydrated()
  const [isLit, setIsLit] = useState(false)
  return (
    <section aria-labelledby="light" className="page-width grid items-center gap-12 md:grid-cols-2 md:gap-16">
      <div className={cn("relative grid grid-cols-2 gap-6 sm:gap-10", isLit && styles.lit)}>
        <div aria-hidden="true" className={styles.sun} />
        {sheets.map(({ before, after, clue, strips, seed }) => (
          <figure key={after}>
            <PapyrusSheet strips={strips} seed={seed} className={cn("aspect-3/4", styles.sheet)} />
            <figcaption aria-live="polite" className="relative mt-6 min-h-20">
              <span className="font-display text-xl">{isLit ? after : before}</span>
              {isLit ? <span className="mt-1 block text-foreground">{clue}</span> : null}
            </figcaption>
          </figure>
        ))}
      </div>
      <div>
        <h2 id="light">Which one is real?</h2>
        <p className="mt-6 max-w-prose text-lg text-muted-foreground">
          Some souvenirs are not made on papyrus at all, but on banana leaf. From the front, the two can look
          alike. Light from behind shows the difference, so you can try this with any sheet, at a window or a
          lamp.
        </p>
        <Button
          size="lg"
          className="mt-8"
          disabled={!isReady}
          aria-pressed={isLit}
          onClick={() => setIsLit(!isLit)}
        >
          Hold them to the light
        </Button>
      </div>
    </section>
  )
}
