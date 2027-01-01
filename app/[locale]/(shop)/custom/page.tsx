import type { Metadata } from "next"
import Image from "next/image"

import { EgyptianNumber } from "@/components/hieroglyphs/egyptian-number"
import { SignPicture } from "@/components/hieroglyphs/sign"
import { InstagramButton } from "@/components/instagram-button"
import { Link } from "@/components/link"
import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { customServices } from "@/features/custom-orders/services"
import { customText } from "@/features/custom-orders/text"
import { getLocale, getText } from "@/lib/get-locale"
import { pageMetadata } from "@/lib/metadata"
import { pageNames } from "@/lib/site"
import certificate from "@/public/images/certificate-sample.png"

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = await getText(customText)
  return pageMetadata("/custom", { title, description })
}

export default async function CustomPage() {
  const locale = await getLocale()
  const text = customText[locale]
  return (
    <>
      <section className="on-maroon">
        <div className="page-width grid items-center gap-12 py-14 md:grid-cols-[1.1fr_1fr] md:gap-16 md:py-20">
          <div>
            <h1>{text.heading}</h1>
            <p className="mt-6 max-w-prose text-lg text-muted-foreground">{text.intro}</p>
            <InstagramButton size="lg" className="mt-8" />
          </div>
          <figure>
            <Image
              src={certificate}
              alt={text.certificate}
              preload
              sizes="(min-width: 80rem) 33rem, (min-width: 48rem) 43vw, 92vw"
              className="w-full"
            />
            <figcaption className="mt-3 text-sm text-muted-foreground">{text.certificateCaption}</figcaption>
          </figure>
        </div>
      </section>

      <div className="page-width grid gap-x-16 gap-y-16 py-20 md:grid-cols-2 md:gap-y-20 md:py-28 lg:gap-x-24">
        {customServices.map(({ id, sign, page }) => {
          const { title, summary, examples } = text.services[id]
          return (
            <section key={id} id={id} className="scroll-mt-28">
              <div className="flex h-20 items-end">
                <SignPicture name={sign} className="max-h-full max-w-28" />
              </div>
              <h2 className="mt-6 text-2xl md:text-3xl">{title}</h2>
              <p className="mt-3 max-w-prose text-lg text-muted-foreground">{summary}</p>
              <ul className="mt-5 list-disc space-y-2 ps-5 marker:text-link-line">
                {examples.map((example) => (
                  <li key={example}>{example}</li>
                ))}
              </ul>
              {page ? (
                <Link href={page} className="mt-5 inline-block py-1 font-medium text-link">
                  {pageNames[locale][page]}
                </Link>
              ) : null}
            </section>
          )
        })}
        <p className="text-muted-foreground md:col-span-full">{text.aboutSigns}</p>
      </div>

      <section aria-labelledby="steps" className="page-width">
        <PapyrusSheet strips={[14, 7]} seed={5} className="px-7 py-12 md:px-14 md:py-16">
          <h2 id="steps">{text.howItWorks}</h2>
          <ol className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {text.steps.map((step, index) => (
              <li key={step.title}>
                <EgyptianNumber value={index + 1} className="h-11 text-primary" />
                <h3 className="mt-5 text-xl">{step.title}</h3>
                <p className="mt-2">{step.text}</p>
              </li>
            ))}
          </ol>
        </PapyrusSheet>
      </section>
    </>
  )
}
