"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { useHydrated } from "@/lib/use-hydrated"
import { useText } from "@/lib/use-locale"
import { cn } from "@/lib/utils"
import piece from "@/public/products/shahada-and-two-holy-mosques.jpg"

import type { playGlow } from "../play-glow"
import still from "../still.webp"
import { glowText } from "../text"
import styles from "./glowing-piece.module.css"

type Player = Awaited<ReturnType<typeof playGlow>>

/** How long the lit sheet is in view before the lamp goes out by itself. */
const LOOK_FIRST = 1500

/** A piece that holds light and shines in the dark. The visitor switches the lamp. */
export function GlowingPiece() {
  const text = useText(glowText)
  const isReady = useHydrated()
  const [isLightOn, setIsLightOn] = useState(true)
  const [player, setPlayer] = useState<Player>()
  const sheetRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wasTouched = useRef(false)

  // The moving glow only loads when the sheet comes near. Visitors who want less motion keep the still picture.
  useEffect(() => {
    const [sheet, canvas] = [sheetRef.current, canvasRef.current]
    if (!sheet || !canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let isGone = false
    let player: Player
    let timer: ReturnType<typeof setTimeout> | undefined

    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry?.isIntersecting) return
        near.disconnect()
        try {
          const { playGlow } = await import("../play-glow")
          player = await playGlow(canvas, () => setPlayer(undefined))
        } catch {
          // The still picture is there without it.
        }
        if (isGone) player?.stop()
        else setPlayer(player)
      },
      { rootMargin: "500px" },
    )
    // Once, and only if the visitor has not pressed the switch, the lamp goes out by itself.
    const seen = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer)
        if (!entry?.isIntersecting) return
        timer = setTimeout(() => {
          seen.disconnect()
          if (!wasTouched.current) setIsLightOn(false)
        }, LOOK_FIRST)
      },
      { threshold: 0.7 },
    )
    near.observe(sheet)
    seen.observe(sheet)
    return () => {
      isGone = true
      clearTimeout(timer)
      near.disconnect()
      seen.disconnect()
      player?.stop()
    }
  }, [])

  useEffect(() => player?.setLight(isLightOn), [player, isLightOn])

  function switchLight() {
    wasTouched.current = true
    setIsLightOn(!isLightOn)
  }

  return (
    <section
      aria-labelledby="glow"
      className={cn(
        styles.room,
        isLightOn ? "bg-background on-papyrus" : cn("on-night", styles.dark),
        player && styles.alive,
      )}
    >
      <div aria-hidden="true" className={styles.lamp} />
      <div className="relative page-width grid py-20 md:grid-cols-2 md:gap-x-16 md:py-28 lg:gap-x-24">
        <div className="md:col-start-2 md:self-end">
          <h2 id="glow">{text.title}</h2>
          <p className="mt-6 max-w-prose text-lg text-muted-foreground">{text.intro}</p>
        </div>
        {/* On a phone the switch is right below the sheet, so a visitor sees what it does. */}
        <div
          ref={sheetRef}
          className={cn(
            "mx-auto mt-10 w-full max-w-72 md:col-start-1 md:row-span-2 md:row-start-1 md:mt-0 md:max-w-104",
            styles.sheet,
          )}
        >
          <Image
            src={piece}
            alt={text.byDay}
            sizes="(min-width: 48rem) 26rem, 18rem"
            className="relative size-full drop-shadow-sheet"
          />
          <div aria-hidden="true" className={styles.night} />
          <div aria-hidden="true" className={styles.still}>
            <Image src={still} alt="" sizes="(min-width: 48rem) 18rem, 12rem" className="size-full" />
          </div>
          <canvas ref={canvasRef} aria-hidden="true" className={styles.canvas} />
        </div>
        <div className="md:col-start-2 md:self-start">
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Button size="lg" disabled={!isReady} onClick={switchLight}>
              <WallSwitch isOn={isLightOn} />
              {isLightOn ? text.lightOff : text.lightOn}
            </Button>
            <Link href="/custom" className="py-2 font-medium text-link">
              {text.ask}
            </Link>
          </div>
          <p className="mt-8 max-w-prose text-sm text-muted-foreground">{text.concept}</p>
          <p role="status" className="sr-only">
            {isLightOn ? null : text.byNight}
          </p>
        </div>
      </div>
    </section>
  )
}

/** The switch beside the door. Its upper or its lower half is pressed in. */
function WallSwitch({ isOn }: { isOn: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="4" y="1" width="12" height="18" rx="2.5" />
      <rect x="7" y={isOn ? 4.5 : 10} width="6" height="5.5" rx="1" fill="currentColor" stroke="none" />
    </svg>
  )
}
