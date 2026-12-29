import type { Metadata } from "next"

import { InstagramButton } from "@/components/instagram-button"
import { getText } from "@/lib/get-locale"
import { pageMetadata } from "@/lib/metadata"

import { faqText } from "./text"

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = await getText(faqText)
  return pageMetadata("/faq", { title, description })
}

export default async function FaqPage() {
  const text = await getText(faqText)
  return (
    <div className="page-width py-14 md:py-20">
      <h1>{text.title}</h1>
      <div className="mt-14 space-y-16 md:mt-20 md:space-y-24">
        {Object.entries(text.topics).map(([id, { title, questions }]) => (
          <section key={id} aria-labelledby={id} className="grid gap-6 md:grid-cols-[1fr_2fr] md:gap-16">
            <h2 id={id} className="scroll-mt-28 text-2xl md:text-3xl">
              {title}
            </h2>
            <div className="max-w-prose space-y-10 md:pt-1">
              {questions.map(({ question, answer }) => (
                <div key={question}>
                  <h3 className="mb-3 text-xl">{question}</h3>
                  <div className="text-lg text-muted-foreground [&_a]:text-foreground [&_a]:text-link [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:ps-5 [&_ul]:marker:text-link-line">
                    {typeof answer === "string" ? <p>{answer}</p> : answer}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-16 mb-5 font-display text-2xl md:mt-24">{text.missing}</p>
      <InstagramButton size="lg" />
    </div>
  )
}
