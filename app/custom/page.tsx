import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { EgyptianNumber } from "@/components/hieroglyphs/egyptian-number"
import { SignPicture } from "@/components/hieroglyphs/sign"
import { InstagramButton } from "@/components/instagram-button"
import { PapyrusSheet } from "@/components/papyrus/papyrus-sheet"
import { customServices, customSteps } from "@/features/custom-orders/content"
import certificate from "@/public/images/certificate-sample.png"

export const metadata: Metadata = {
  title: "Custom work",
  description:
    "Papyrus certificates, menus, invitations and names, made to order in Egypt for schools, federations, companies and families.",
}

export default function CustomPage() {
  return (
    <>
      <section className="on-maroon">
        <div className="page-width grid items-center gap-12 py-14 md:grid-cols-[1.1fr_1fr] md:gap-16 md:py-20">
          <div>
            <h1>Papyrus made for your occasion</h1>
            <p className="mt-6 max-w-prose text-lg text-muted-foreground">
              We have made certificates for Japanese schools in Egypt and for sports federations, and
              invitations for weddings and events. Tell us what you need.
            </p>
            <InstagramButton size="lg" className="mt-8" />
          </div>
          <figure>
            <Image
              src={certificate}
              alt="Papyrus participation certificate in Arabic, with a winged sun at the top, a green lotus border and the flags of six countries"
              preload
              sizes="(min-width: 80rem) 33rem, (min-width: 48rem) 43vw, 92vw"
              className="w-full"
            />
            <figcaption className="mt-3 text-sm text-muted-foreground">
              A participation certificate we made for a karate championship
            </figcaption>
          </figure>
        </div>
      </section>

      <div className="page-width grid gap-x-16 gap-y-16 py-20 md:grid-cols-2 md:gap-y-20 md:py-28 lg:gap-x-24">
        {customServices.map(({ id, sign, title, summary, examples, link }) => (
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
            {link ? (
              <Link href={link.href} className="mt-5 inline-block py-1 font-medium text-link">
                {link.label}
              </Link>
            ) : null}
          </section>
        ))}
        <p className="text-muted-foreground md:col-span-full">
          The four small drawings are hieroglyphs: a papyrus roll, an offering table, a scribe’s tools and a
          heart.
        </p>
      </div>

      <section aria-labelledby="steps" className="page-width">
        <PapyrusSheet strips={[14, 7]} seed={5} className="px-7 py-12 md:px-14 md:py-16">
          <h2 id="steps">How it works</h2>
          <ol className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {customSteps.map(({ title, text }, index) => (
              <li key={title}>
                <EgyptianNumber value={index + 1} className="h-11 text-primary" />
                <h3 className="mt-5 text-xl">{title}</h3>
                <p className="mt-2">{text}</p>
              </li>
            ))}
          </ol>
        </PapyrusSheet>
      </section>
    </>
  )
}
