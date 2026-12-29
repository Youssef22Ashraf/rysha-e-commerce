import { EgyptianNumber } from "@/components/hieroglyphs/egyptian-number"
import { Link } from "@/components/link"
import { sharedText } from "@/components/text"
import { Button } from "@/components/ui/button"
import { getLocale } from "@/lib/get-locale"

import { storyText } from "../text"

/** What happens in each scene. The last step leads to the finished pieces. */
export async function StorySteps() {
  const locale = await getLocale()
  const { steps } = storyText[locale]
  return steps.map(({ title, text }, index) => (
    <li key={title} className="flex min-h-[64svh] flex-col justify-center lg:min-h-[90svh]">
      <EgyptianNumber value={index + 1} className="h-10 self-start text-primary" />
      <h2 className="mt-5 text-3xl md:text-4xl">{title}</h2>
      <p className="mt-4 max-w-md text-lg text-muted-foreground md:text-xl">{text}</p>
      {index === steps.length - 1 ? (
        <Button asChild size="lg" className="mt-8 self-start">
          <Link href="/shop">{sharedText[locale].seeAllPieces}</Link>
        </Button>
      ) : null}
    </li>
  ))
}
