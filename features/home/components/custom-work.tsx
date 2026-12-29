import Image from "next/image"

import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { getText } from "@/lib/get-locale"
import certificate from "@/public/images/certificate-sample.png"

import { homeText } from "../text"

export async function CustomWork() {
  const text = await getText(homeText)
  return (
    <section
      aria-labelledby="custom"
      className="page-width grid items-center gap-10 md:grid-cols-2 md:gap-16 lg:gap-24"
    >
      <Image
        src={certificate}
        alt={text.certificate}
        sizes="(min-width: 80rem) 35rem, (min-width: 48rem) 45vw, 92vw"
        className="w-full"
      />
      <div>
        <h2 id="custom">{text.custom}</h2>
        <p className="mt-6 max-w-prose text-lg text-muted-foreground">{text.customIntro}</p>
        <Button asChild size="lg" className="mt-8">
          <Link href="/custom">{text.orderCustom}</Link>
        </Button>
      </div>
    </section>
  )
}
