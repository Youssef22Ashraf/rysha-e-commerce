import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"

import { InstagramButton } from "@/components/instagram-button"

export const metadata: Metadata = {
  title: "Questions and answers",
  description: "How to order from Rysha, which size to choose, and how to look after papyrus.",
}

const sizeGuide = [
  { size: "20 × 30 cm", like: "1 sheet of printer paper", place: "A desk or a shelf" },
  { size: "30 × 40 cm", like: "2 sheets", place: "A narrow wall or an office" },
  { size: "40 × 60 cm", like: "4 sheets", place: "A bedroom or an entrance" },
  { size: "70 × 100 cm", like: "A cinema poster", place: "Above a sofa or a table" },
]

export default function FaqPage() {
  return (
    <div className="page-width py-14 md:py-20">
      <h1>Questions and answers</h1>
      <div className="mt-14 space-y-16 md:mt-20 md:space-y-24">
        <Topic id="ordering" title="Ordering">
          <Question title="How do I order?">
            <p>
              Add the pieces you like to your cart. On the last page, copy your order and send it to us as an
              Instagram message. We reply with the delivery time and how to pay.
            </p>
          </Question>
          <Question title="Can I pay on this site?">
            <p>Not yet. We tell you how to pay when we answer your order.</p>
          </Question>
          <Question title="Do you deliver to me?">
            <p>Write your city and country in your message, and we will tell you before you pay.</p>
          </Question>
        </Topic>

        <Topic id="sizes" title="Sizes and papyrus">
          <Question title="Which size should I choose?">
            <p className="mb-5">
              The page of every piece shows its sizes on a wall, above a sofa. This table helps too.
            </p>
            <table className="w-full text-start text-sm sm:text-base">
              <thead>
                <tr className="border-b">
                  <th className="py-2 pe-4 text-start font-medium">Size</th>
                  <th className="py-2 pe-4 text-start font-medium">About as big as</th>
                  <th className="py-2 text-start font-medium">Good for</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {sizeGuide.map(({ size, like, place }) => (
                  <tr key={size}>
                    <th scope="row" className="py-3 pe-4 text-start font-normal whitespace-nowrap">
                      {size}
                    </th>
                    <td className="py-3 pe-4">{like}</td>
                    <td className="py-3">{place}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Question>
          <Question title="What is papyrus?">
            <p>
              Not paper, but a plant. Its stem is cut into strips, laid in two layers and pressed. See{" "}
              <Link href="/how-papyrus-is-made" className="text-foreground text-link">
                how papyrus is made
              </Link>
              , and how the light shows if a sheet is real.
            </p>
          </Question>
          <Question title="What is the difference between natural and aged papyrus?">
            <p>Natural papyrus is lighter. Aged papyrus is darker, with a golden tone.</p>
          </Question>
          <Question title="Will my piece look exactly like the photo?">
            <p>
              Almost. Papyrus is a plant, so the fibres and the colour are a little different in every sheet.
            </p>
          </Question>
        </Topic>

        <Topic id="custom" title="Custom work">
          <Question title="Can you make something that is not in the shop?">
            <p>
              Yes. We make certificates, menus, invitations, and names in hieroglyphs or Arabic. See{" "}
              <Link href="/custom" className="text-foreground text-link">
                custom work
              </Link>
              .
            </p>
          </Question>
          <Question title="Can you write a name in hieroglyphs?">
            <p>
              Yes, from English or Arabic letters.{" "}
              <Link href="/name-in-hieroglyphs" className="text-foreground text-link">
                Write the name here
              </Link>{" "}
              to see its signs and to order it on papyrus.
            </p>
          </Question>
          <Question title="What should I send you?">
            <p>
              Tell us what it is for, the size, how many you need and when you need them. A logo or a picture
              of something you like helps too.
            </p>
          </Question>
        </Topic>

        <Topic id="care" title="Looking after papyrus">
          <Question title="How do I keep it beautiful?">
            <ul className="list-disc space-y-2 ps-5 marker:text-link-line">
              <li>Hang it away from direct sunlight. Light fades colours, and that cannot be undone.</li>
              <li>Keep it away from damp and heat, such as a bathroom, a stove or a heater.</li>
              <li>Frame it with a border or spacer, so the papyrus does not touch the glass.</li>
              <li>Hold it with clean, dry hands. Do not fold it, and never clean it with water.</li>
            </ul>
          </Question>
        </Topic>
      </div>
      <p className="mt-16 mb-5 font-display text-2xl md:mt-24">Did we miss your question?</p>
      <InstagramButton size="lg" />
    </div>
  )
}

function Topic({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-6 md:grid-cols-[1fr_2fr] md:gap-16">
      <h2 id={id} className="scroll-mt-28 text-2xl md:text-3xl">
        {title}
      </h2>
      <div className="max-w-prose space-y-10 md:pt-1">{children}</div>
    </section>
  )
}

function Question({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 text-xl">{title}</h3>
      <div className="text-lg text-muted-foreground">{children}</div>
    </div>
  )
}
