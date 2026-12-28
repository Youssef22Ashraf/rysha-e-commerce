import type { Metadata } from "next"

import { LightTest } from "@/features/papyrus-story/components/light-test"
import { PapyrusHistory } from "@/features/papyrus-story/components/papyrus-history"
import { Story } from "@/features/papyrus-story/components/story"

export const metadata: Metadata = {
  title: "How papyrus is made",
  description:
    "From a plant in the water to a painted picture: how papyrus is made, step by step, and how to tell a real sheet from a copy.",
}

export default function HowPapyrusIsMadePage() {
  return (
    <>
      <Story>
        <h1>How papyrus is made</h1>
        <p className="mt-6 max-w-md text-lg text-muted-foreground md:text-xl">
          Egyptians wrote on papyrus five thousand years ago. Follow one stem from the water to the finished
          picture.
        </p>
      </Story>
      <div className="space-y-24 pt-24 md:space-y-32 md:pt-32">
        <LightTest />
        <PapyrusHistory />
      </div>
    </>
  )
}
