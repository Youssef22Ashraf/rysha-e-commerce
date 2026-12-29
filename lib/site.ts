import { pageLink } from "./links"

export const site = {
  name: "Rysha",
  arabicName: "ريشة",
  title: "Rysha | Handmade papyrus art from Egypt",
  description:
    "Handmade papyrus art from Egypt: Pharaonic symbols, Islamic calligraphy, and custom certificates and invitations.",
  instagram: { handle: "@rysha0824", url: "https://www.instagram.com/rysha0824/" },
} as const

export const mainNavigation = [
  pageLink("Shop", "/shop"),
  pageLink("Pharaonic art", "/collections/pharaonic"),
  pageLink("Islamic art", "/collections/islamic"),
  pageLink("Custom work", "/custom"),
  pageLink("About", "/about"),
  pageLink("Contact", "/contact"),
]

export const footerNavigation = [
  ...mainNavigation,
  pageLink("Questions", "/faq"),
  pageLink("Your name in hieroglyphs", "/name-in-hieroglyphs"),
  pageLink("How papyrus is made", "/how-papyrus-is-made"),
]
