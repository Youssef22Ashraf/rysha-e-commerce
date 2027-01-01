import { translated, type Locale } from "@/core/locale"
import { governorates, NO_GOVERNORATE, type Governorate } from "@/core/places"

import { countryName } from "./format"

export const governorateNames = translated<Record<Governorate, string>>({
  en: {
    C: "Cairo",
    GZ: "Giza",
    ALX: "Alexandria",
    KB: "Qalyubia",
    SHR: "Sharqia",
    DK: "Dakahlia",
    GH: "Gharbia",
    MNF: "Monufia",
    BH: "Beheira",
    KFS: "Kafr El Sheikh",
    DT: "Damietta",
    PTS: "Port Said",
    IS: "Ismailia",
    SUZ: "Suez",
    FYM: "Fayoum",
    BNS: "Beni Suef",
    MN: "Minya",
    AST: "Assiut",
    SHG: "Sohag",
    KN: "Qena",
    LX: "Luxor",
    ASN: "Aswan",
    BA: "Red Sea",
    JS: "South Sinai",
    SIN: "North Sinai",
    MT: "Matrouh",
    WAD: "New Valley",
  },
  ar: {
    C: "القاهرة",
    GZ: "الجيزة",
    ALX: "الإسكندرية",
    KB: "القليوبية",
    SHR: "الشرقية",
    DK: "الدقهلية",
    GH: "الغربية",
    MNF: "المنوفية",
    BH: "البحيرة",
    KFS: "كفر الشيخ",
    DT: "دمياط",
    PTS: "بورسعيد",
    IS: "الإسماعيلية",
    SUZ: "السويس",
    FYM: "الفيوم",
    BNS: "بني سويف",
    MN: "المنيا",
    AST: "أسيوط",
    SHG: "سوهاج",
    KN: "قنا",
    LX: "الأقصر",
    ASN: "أسوان",
    BA: "البحر الأحمر",
    JS: "جنوب سيناء",
    SIN: "شمال سيناء",
    MT: "مطروح",
    WAD: "الوادي الجديد",
  },
})

const isGovernorate = (code: string): code is Governorate => governorates.some((known) => known === code)

const noGovernorate = translated({
  en: "Egypt, governorate not written down",
  ar: "مصر، المحافظة غير مسجلة",
})

/** The name of a place as it stands in an address: DE, EG-GZ or EG-none. */
export function chosenPlaceName(place: string, locale: Locale): string {
  if (place === NO_GOVERNORATE) return noGovernorate[locale]
  const [country = "", region = null] = place.split("-")
  return placeName(country, region, locale)
}

/** Giza for an order from Egypt, and Germany for an order from there. */
export const placeName = (countryCode: string, region: string | null, locale: Locale): string =>
  region !== null && isGovernorate(region)
    ? governorateNames[locale][region]
    : countryName(countryCode, locale)
