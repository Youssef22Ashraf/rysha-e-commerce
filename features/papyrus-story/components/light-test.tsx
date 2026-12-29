"use client"

import { useState } from "react"

import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { Button } from "@/components/ui/button"
import { useHydrated } from "@/lib/use-hydrated"
import { useText } from "@/lib/use-locale"
import { cn } from "@/lib/utils"

import { lightTestText } from "../light-test-text"
import styles from "./light-test.module.css"

const sheets = [
  { id: "copy", strips: [1, 0], seed: 6 },
  { id: "real", strips: [6, 8], seed: 3 },
] as const

/** Two sheets look alike until light shines through them. */
export function LightTest() {
  const text = useText(lightTestText)
  const isReady = useHydrated()
  const [isLit, setIsLit] = useState(false)
  return (
    <section aria-labelledby="light" className="page-width grid items-center gap-12 md:grid-cols-2 md:gap-16">
      <div className={cn("relative grid grid-cols-2 gap-6 sm:gap-10", isLit && styles.lit)}>
        <div aria-hidden="true" className={styles.sun} />
        {sheets.map(({ id, strips, seed }) => (
          <figure key={id}>
            <PapyrusSheet strips={strips} seed={seed} className={cn("aspect-3/4", styles.sheet)} />
            <figcaption aria-live="polite" className="relative mt-6 min-h-20">
              <span className="font-display text-xl">{isLit ? text[id].after : text[id].before}</span>
              {isLit ? <span className="mt-1 block text-foreground">{text[id].clue}</span> : null}
            </figcaption>
          </figure>
        ))}
      </div>
      <div>
        <h2 id="light">{text.title}</h2>
        <p className="mt-6 max-w-prose text-lg text-muted-foreground">{text.intro}</p>
        <Button
          size="lg"
          className="mt-8"
          disabled={!isReady}
          aria-pressed={isLit}
          onClick={() => setIsLit(!isLit)}
        >
          {text.holdToLight}
        </Button>
      </div>
    </section>
  )
}
