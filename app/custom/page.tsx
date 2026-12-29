import { Check } from "lucide-react"
import type { Metadata } from "next"
import Image from "next/image"

import { InstagramButton } from "@/components/instagram-button"
import { customServices, customSteps } from "@/features/custom-orders/content"

export const metadata: Metadata = {
  title: "Custom work",
  description:
    "Papyrus certificates, menus, invitations and names, made to order in Egypt for schools, federations, companies and families.",
}

export default function CustomPage() {
  return (
    <>
      <section className="bg-beige-100">
        <div className="page-width py-12 md:py-20">
          <h1 className="max-w-3xl text-4xl md:text-5xl">Papyrus made for your occasion</h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            We have made certificates for Japanese schools in Egypt and for sports federations, and
            invitations for weddings and events. Tell us what you need.
          </p>
          <InstagramButton size="lg" className="mt-8" />
        </div>
      </section>

      <div className="page-width divide-y">
        {customServices.map(({ id, title, summary, examples, photo }) => (
          <section
            key={id}
            id={id}
            className="grid scroll-mt-20 gap-6 py-12 md:grid-cols-2 md:gap-16 md:py-16"
          >
            <div className="space-y-6">
              <h2 className="text-3xl">{title}</h2>
              <p className="max-w-prose text-muted-foreground">{summary}</p>
              {photo ? <ExampleList examples={examples} /> : null}
            </div>
            {photo ? (
              <figure>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="(min-width: 80rem) 36rem, (min-width: 48rem) 45vw, 92vw"
                  className="w-full rounded-lg border"
                />
                <figcaption className="mt-3 text-sm text-muted-foreground">{photo.caption}</figcaption>
              </figure>
            ) : (
              <ExampleList examples={examples} />
            )}
          </section>
        ))}
      </div>

      <section aria-labelledby="steps" className="border-y bg-beige-50">
        <div className="page-width py-16">
          <h2 id="steps" className="text-3xl">
            How it works
          </h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {customSteps.map(({ title, text }, index) => (
              <li key={title} className="rounded-lg border bg-card p-6">
                <p aria-hidden="true" className="font-display text-3xl font-bold text-primary">
                  {index + 1}
                </p>
                <h3 className="mt-3 text-xl">{title}</h3>
                <p className="mt-2 text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}

function ExampleList({ examples }: { examples: readonly string[] }) {
  return (
    <ul className="space-y-3">
      {examples.map((example) => (
        <li key={example} className="flex gap-3">
          <Check className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          {example}
        </li>
      ))}
    </ul>
  )
}
