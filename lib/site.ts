import { translated } from "@/core/locale"

import type { Page } from "./pages"

export const siteText = translated({
  en: {
    name: "Rysha",
    title: "Rysha | Handmade papyrus art from Egypt",
    description:
      "Handmade papyrus art from Egypt: Pharaonic symbols, Islamic calligraphy, and custom certificates and invitations.",
    /** Describes the picture that a shared link shows. */
    sharePicture:
      "Rysha, handmade papyrus art from Egypt. Beside it, a framed papyrus with an empty cartouche between two lotus flowers.",
  },
  ar: {
    name: "ريشة",
    title: "ريشة | لوحات بردي مصنوعة يدويًا في مصر",
    description: "لوحات بردي مصنوعة يدويًا في مصر: رموز فرعونية وخط عربي وشهادات ودعوات حسب الطلب.",
    sharePicture:
      "ريشة، لوحات بردي مصنوعة يدويًا في مصر. وبجانبها بردية في إطار، فيها خرطوش فارغ بين زهرتي لوتس.",
  },
})

export const instagram = { handle: "@rysha0824", url: "https://www.instagram.com/rysha0824/" }

export const mainNavigation = [
  "/shop",
  "/collections/pharaonic",
  "/collections/islamic",
  "/custom",
  "/about",
  "/contact",
] as const satisfies readonly Page[]

export const footerNavigation = [
  ...mainNavigation,
  "/faq",
  "/name-in-hieroglyphs",
  "/how-papyrus-is-made",
] as const satisfies readonly Page[]

/** What a page is called in menus and links. */
export const pageNames = translated<Record<(typeof footerNavigation)[number], string>>({
  en: {
    "/shop": "Shop",
    "/collections/pharaonic": "Pharaonic art",
    "/collections/islamic": "Islamic art",
    "/custom": "Custom work",
    "/about": "About",
    "/contact": "Contact",
    "/faq": "Questions",
    "/name-in-hieroglyphs": "Your name in hieroglyphs",
    "/how-papyrus-is-made": "How papyrus is made",
  },
  ar: {
    "/shop": "المتجر",
    "/collections/pharaonic": "الفن الفرعوني",
    "/collections/islamic": "الفن الإسلامي",
    "/custom": "طلبات خاصة",
    "/about": "عن ريشة",
    "/contact": "تواصل معنا",
    "/faq": "أسئلة وأجوبة",
    "/name-in-hieroglyphs": "اسمك بالهيروغليفية",
    "/how-papyrus-is-made": "كيف يُصنع البردي",
  },
})
