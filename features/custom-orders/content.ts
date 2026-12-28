import type { Photo } from "@/core/product"

export interface CustomService {
  readonly id: string
  readonly title: string
  readonly summary: string
  readonly examples: readonly string[]
  readonly photo?: Photo & { readonly width: number; readonly height: number; readonly caption: string }
}

export const customServices: readonly CustomService[] = [
  {
    id: "certificates",
    title: "Certificates and awards",
    summary:
      "Papyrus certificates for sports federations, schools, universities and companies. We add your logo, signatures and text in Arabic, English or another language.",
    examples: [
      "Achievement and participation certificates",
      "School and graduation certificates",
      "Company awards with your design and logo",
    ],
    photo: {
      src: "/images/certificate-sample.png",
      alt: "Papyrus participation certificate in Arabic, with a winged sun at the top, a green lotus border and the flags of six countries",
      width: 1170,
      height: 1154,
      caption: "A participation certificate we made for a karate championship",
    },
  },
  {
    id: "business",
    title: "Restaurants, hotels and companies",
    summary: "Papyrus pieces that bring Egyptian heritage into your business.",
    examples: ["Restaurant menus", "Hotel and tourism cards", "Company gifts", "Event invitations"],
  },
  {
    id: "schools",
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
    title: "Personal pieces and gifts",
    summary: "A piece made for one person, one family or one day.",
    examples: [
      "Names in hieroglyphs or Arabic calligraphy",
      "Wedding and anniversary pieces",
      "Family trees with Egyptian or Islamic designs",
      "Zodiac and birth charts in Egyptian style",
    ],
  },
]

export const customSteps = [
  { title: "Tell us your idea", text: "What it is for, the size, how many you need and when you need them." },
  { title: "See the design", text: "Ashraf prepares a sketch of your piece for you to approve." },
  { title: "We make it", text: "Your piece is made on real papyrus." },
  { title: "Delivery", text: "We pack it carefully and send it to you, ready to display or present." },
] as const
