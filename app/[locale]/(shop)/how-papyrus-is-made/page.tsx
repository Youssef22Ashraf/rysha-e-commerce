import type { Metadata } from "next"

import { LightTest } from "@/features/papyrus-story/components/light-test"
import { PapyrusHistory } from "@/features/papyrus-story/components/papyrus-history"
import { Story } from "@/features/papyrus-story/components/story"
import { StorySteps } from "@/features/papyrus-story/components/story-steps"
import { storyText } from "@/features/papyrus-story/text"
import { getText } from "@/lib/get-locale"
import { pageMetadata } from "@/lib/metadata"

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = await getText(storyText)
  return pageMetadata("/how-papyrus-is-made", { title, description })
}

export default async function HowPapyrusIsMadePage() {
  const { title, intro } = await getText(storyText)
  return (
    <>
      <Story
        title={
          <>
            <h1>{title}</h1>
            <p className="mt-6 max-w-md text-lg text-muted-foreground md:text-xl">{intro}</p>
          </>
        }
        steps={<StorySteps />}
      />
      <div className="space-y-24 pt-24 md:space-y-32 md:pt-32">
        <LightTest />
        <PapyrusHistory />
      </div>
    </>
  )
}
