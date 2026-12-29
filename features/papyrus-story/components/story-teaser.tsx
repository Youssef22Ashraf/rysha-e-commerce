import Link from "next/link"

import { Button } from "@/components/ui/button"

import { Marsh } from "../drawings/marsh"

/** Invites visitors of the home page to the story. */
export function StoryTeaser() {
  return (
    <section aria-labelledby="papyrus" className="on-maroon">
      <div className="page-width grid items-center gap-10 py-16 md:grid-cols-2 md:gap-16 md:py-20 lg:gap-24">
        <svg viewBox="18 78 444 444" aria-hidden="true" className="mx-auto w-full max-w-md">
          <Marsh />
        </svg>
        <div>
          <h2 id="papyrus">From a plant to a picture</h2>
          <p className="mt-6 max-w-prose text-lg text-muted-foreground">
            Every sheet begins in the water. Follow one stem of papyrus until it is ready to hang on your
            wall.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/how-papyrus-is-made">See how papyrus is made</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
