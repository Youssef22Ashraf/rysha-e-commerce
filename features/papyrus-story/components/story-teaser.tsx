import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { getText } from "@/lib/get-locale"

import { Marsh } from "../drawings/marsh"
import { storyText } from "../text"

/** Invites visitors of the home page to the story. */
export async function StoryTeaser() {
  const text = await getText(storyText)
  return (
    <section aria-labelledby="papyrus" className="on-maroon">
      <div className="page-width grid items-center gap-10 py-16 md:grid-cols-2 md:gap-16 md:py-20 lg:gap-24">
        <svg viewBox="18 78 444 444" aria-hidden="true" className="mx-auto w-full max-w-md">
          <Marsh />
        </svg>
        <div>
          <h2 id="papyrus">{text.invitation}</h2>
          <p className="mt-6 max-w-prose text-lg text-muted-foreground">{text.invitationText}</p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/how-papyrus-is-made">{text.seeStory}</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
