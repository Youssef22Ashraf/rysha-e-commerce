import { translated } from "@/core/locale"
import { instagram } from "@/lib/site"

const handle = <bdi dir="ltr">{instagram.handle}</bdi>

export const contactText = translated({
  en: {
    title: "Contact",
    description: "Ask Rysha about a piece, a custom order or delivery.",
    heading: "Write to us",
    text: <>Ask about a piece, a custom order or delivery. We answer messages on Instagram at {handle}.</>,
  },
  ar: {
    title: "تواصل معنا",
    description: "اسأل ريشة عن قطعة أو طلب خاص أو عن التوصيل.",
    heading: "اكتب إلينا",
    text: <>اسأل عن قطعة أو طلب خاص أو عن التوصيل. نرد على الرسائل في حسابنا على إنستجرام {handle}.</>,
  },
})
