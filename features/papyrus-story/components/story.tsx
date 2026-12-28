"use client"

import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Link from "next/link"
import { useRef, type ReactNode } from "react"

import { EgyptianNumber } from "@/components/hieroglyphs/egyptian-number"
import { Button } from "@/components/ui/button"

import { storySteps } from "../content"
import { SETTLED, tellStory } from "../tell-story"
import { Stage } from "./stage"

gsap.registerPlugin(useGSAP, ScrollTrigger)

/** The steps scroll by, and the stage next to them shows what happens. */
export function Story({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const list = gsap.utils.toArray<HTMLElement>("ol", root.current)[0]
      const media = gsap.matchMedia()
      media.add(
        {
          isWide: "(width >= 64rem)",
          isNarrow: "(width < 64rem)",
          isCalm: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          if (!list || !root.current) return
          const story = tellStory(root.current)
          // The height at which a visitor reads. On a phone, the stage covers the upper half.
          const line = context.conditions?.isWide ? "50%" : "75%"

          if (!context.conditions?.isCalm) {
            ScrollTrigger.create({
              animation: story,
              trigger: list,
              start: `top ${line}`,
              end: `bottom ${line}`,
              scrub: 0.5,
            })
            return
          }

          // Without motion, every step shows its finished scene.
          gsap.utils.toArray<HTMLElement>(list.children).forEach((step, index) => {
            ScrollTrigger.create({
              trigger: step,
              start: `top ${line}`,
              end: `bottom ${line}`,
              onToggle: ({ isActive }) => {
                if (isActive) story.time(index + SETTLED)
              },
            })
          })
        },
      )
    },
    { scope: root },
  )

  return (
    // Strips wait beside the screen until it is their turn, so the section hides what lies outside.
    <section className="overflow-x-clip on-maroon">
      <div ref={root} className="page-width lg:grid lg:grid-cols-2 lg:gap-x-16">
        <div className="py-14 lg:flex lg:min-h-[70svh] lg:flex-col lg:justify-center">{children}</div>
        {/* On a phone, the steps pass behind the stage. It starts a little under the header, so no gap opens. */}
        <div className="z-10 bg-background max-lg:sticky max-lg:top-17.5 max-lg:h-[46svh] max-lg:py-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="@container-size grid h-full place-items-center lg:sticky lg:top-18 lg:h-[calc(100svh-4.5rem)]">
            <Stage />
          </div>
        </div>
        <ol>
          {storySteps.map(({ title, text, link }, index) => (
            <li key={title} className="flex min-h-[64svh] flex-col justify-center lg:min-h-[90svh]">
              <EgyptianNumber value={index + 1} className="h-10 self-start text-primary" />
              <h2 className="mt-5 text-3xl md:text-4xl">{title}</h2>
              <p className="mt-4 max-w-md text-lg text-muted-foreground md:text-xl">{text}</p>
              {link ? (
                <Button asChild size="lg" className="mt-8 self-start">
                  <Link href={link.href}>{link.label}</Link>
                </Button>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
