import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import certificate from "@/public/images/certificate-sample.png"

export function CustomWork() {
  return (
    <section
      aria-labelledby="custom"
      className="page-width grid items-center gap-10 md:grid-cols-2 md:gap-16 lg:gap-24"
    >
      <Image
        src={certificate}
        alt="Papyrus participation certificate in Arabic, with a winged sun at the top and a green lotus border"
        sizes="(min-width: 80rem) 35rem, (min-width: 48rem) 45vw, 92vw"
        className="w-full"
      />
      <div>
        <h2 id="custom">Made for your occasion</h2>
        <p className="mt-6 max-w-prose text-lg text-muted-foreground">
          We have made certificates for Japanese schools in Egypt and for sports federations, and invitations
          for weddings and events. Tell us what you need, and we draw it for you.
        </p>
        <Button asChild size="lg" className="mt-8">
          <Link href="/custom">Order something custom</Link>
        </Button>
      </div>
    </section>
  )
}
