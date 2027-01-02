import Image from "next/image"

import { Link } from "@/components/link"
import { Signature } from "@/components/signature/signature"
import { getText } from "@/lib/get-locale"
import corner from "@/public/products/99-names-of-allah-corner.jpg"

import { homeText } from "../text"

/** The artist behind the pieces, and how to know his work. */
export async function Artist() {
  const text = await getText(homeText)
  return (
    <section
      aria-labelledby="artist"
      className="page-width grid items-center gap-10 md:grid-cols-2 md:gap-16 lg:gap-24"
    >
      <div>
        <h2 id="artist">{text.artist}</h2>
        <p className="mt-6 max-w-prose text-lg text-muted-foreground">{text.artistIntro}</p>
        <Signature className="mt-8 max-w-lg md:px-12" />
        <Link href="/about" className="mt-8 inline-block py-2 font-medium text-link">
          {text.ourStory}
        </Link>
      </div>
      <Image
        src={corner}
        alt={text.corner}
        sizes="(min-width: 80rem) 35rem, (min-width: 48rem) 45vw, 92vw"
        className="w-full"
      />
    </section>
  )
}
