import type { SignName } from "@/components/hieroglyphs/sign-shapes"
import { pageLink, type PageLink } from "@/lib/links"

export interface CustomService {
  readonly id: string
  readonly sign: SignName
  readonly title: string
  readonly summary: string
  readonly examples: readonly string[]
  readonly link?: PageLink
}

export const customServices: readonly CustomService[] = [
  {
    id: "certificates",
    sign: "papyrusRoll",
    title: "Certificates and awards",
    summary:
      "Papyrus certificates for sports federations, schools, universities and companies. We add your logo, signatures and text in Arabic, English or another language.",
    examples: [
      "Achievement and participation certificates",
      "School and graduation certificates",
      "Company awards with your design and logo",
    ],
  },
  {
    id: "business",
    sign: "offeringTable",
    title: "Restaurants, hotels and companies",
    summary: "Papyrus pieces that bring Egyptian heritage into your business.",
    examples: ["Restaurant menus", "Hotel and tourism cards", "Company gifts", "Event invitations"],
  },
  {
    id: "schools",
    sign: "scribeTools",
    title: "Schools and learning",
    summary: "Papyrus that brings history and culture to life for students.",
    examples: [
      "School certificates",
      "Historical timelines and charts",
      "Hieroglyph and Arabic writing sheets",
      "Pieces for cultural exchange programmes",
    ],
  },
  {
    id: "personal",
    sign: "heart",
    title: "Personal pieces and gifts",
    summary: "A piece made for one person, one family or one day.",
    examples: [
      "Names in hieroglyphs or Arabic calligraphy",
      "Wedding and anniversary pieces",
      "Family trees with Egyptian or Islamic designs",
      "Zodiac and birth charts in Egyptian style",
    ],
    link: pageLink("See your name in hieroglyphs", "/name-in-hieroglyphs"),
  },
]

export const customSteps = [
  { title: "Tell us your idea", text: "What it is for, the size, how many you need and when you need them." },
  { title: "See the design", text: "Ashraf prepares a sketch of your piece for you to approve." },
  { title: "We make it", text: "Your piece is made on real papyrus." },
  { title: "Delivery", text: "We pack it carefully and send it to you, ready to display or present." },
] as const
