"use client"

import { useEffect, useId, useRef, useState } from "react"

import { translated } from "@/core/locale"
import { useText } from "@/lib/use-locale"

import styles from "./signature.module.css"

const signatureText = translated({
  en: { signature: "The signature of the artist: Ashraf, in English and in Arabic letters" },
  ar: { signature: "توقيع الفنان: أشرف، بالحروف الإنجليزية والعربية" },
})

export interface SignatureDrawing {
  /** The outline of the ink, 480 wide and 150 high. */
  readonly ink: string
  /** The way of the pen. Each stroke is as wide as the ink under it, so the ink shows where the pen has been. */
  readonly strokes: readonly { readonly path: string; readonly length: number }[]
}

const secondsPerUnit = 0.0021
const pause = 0.05

const secondsOf = ({ length }: { length: number }) => length * secondsPerUnit

/** One stroke after the other. */
const timed = (strokes: SignatureDrawing["strokes"]) =>
  strokes.map((stroke, index) => ({
    path: stroke.path,
    duration: secondsOf(stroke),
    delay: strokes.slice(0, index).reduce((time, earlier) => time + secondsOf(earlier) + pause, 0),
  }))

/** The artist signs: the signature writes itself when it comes into view. Without motion it is simply there. */
export function WritingSignature({ drawing }: { drawing: SignatureDrawing }) {
  const { signature } = useText(signatureText)
  const mask = useId()
  const writing = timed(drawing.strokes)
  const ref = useRef<SVGSVGElement>(null)
  const [state, setState] = useState<"written" | "waiting" | "writing">("written")

  useEffect(() => {
    if (!ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return setState("waiting")
        setState("writing")
        observer.disconnect()
      },
      { threshold: 0.6 },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <svg
      ref={ref}
      viewBox="0 0 480 150"
      role="img"
      aria-label={signature}
      className={styles.signature}
      data-state={state}
    >
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="480" height="150">
        {writing.map(({ path, duration, delay }, index) => (
          <path
            key={path}
            d={path}
            pathLength={1}
            style={{ animationDuration: `${duration}s`, animationDelay: `${delay}s` }}
            onAnimationEnd={index === writing.length - 1 ? () => setState("written") : undefined}
          />
        ))}
      </mask>
      <g className={styles.ink} mask={`url(#${mask})`}>
        <path d={drawing.ink} fillRule="evenodd" />
      </g>
    </svg>
  )
}
