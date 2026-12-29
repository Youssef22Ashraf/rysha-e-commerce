import { describe, expect, it } from "vitest"

import { sampleSlugs, searchSamples } from "./sample-products"

const cartouche = "pharaonic-cartouche-lotus"
const zodiac = "the-zodiac"
const ankh = "ankh-key-of-life"
const shahada = "islamic-calligraphy-shahada"
const horus = "eye-of-horus"
const kursi = "quranic-verse-ayatul-kursi"

describe("what visitors search for", () => {
  it.each([
    [
      [
        "ayat al kursi",
        "ayat el korsi",
        "Ayat-ul-Kursi",
        "ayatulkursi",
        "throne verse",
        "ayet el korsy",
        "koran",
        "holy quran",
      ],
      [kursi],
    ],
    [["اية الكرسى", "ايه الكرسي", "القرآن الكريم", "الله لا إله إلا هو الحي القيوم"], [kursi]],
    [["shahadah", "la ilaha illallah muhammad rasul allah", "الشهادتين", "محمد رسول الله"], [shahada]],
    [
      ["eye of the horus", "eye of ra", "wadjet", "egyptian gods", "evil eye", "Ra's eye", "عين حورص", "رع"],
      [horus],
    ],
    [["key of life", "anhk", "ankhs", "مفتاح الحياه"], [ankh]],
    [
      ["zodiak", "star sign", "birthday gift", "scorpio", "Pisces", "برج العقرب", "عيد ميلاد", "برجي"],
      [zodiac],
    ],
    [["cartuche", "lotos", "my name in hieroglyphs", "زهرة اللوتس", "اكتب اسمي", "لوطس"], [cartouche]],
    [
      ["islamic gift", "eid mubarak", "رمضان كريم", "خط عربي", "لوحات اسلامية", "بركة"],
      [shahada, kursi],
    ],
    [
      ["70 × 100 cm", "70 x 100", "size 70x100cm", "٧٠ × ١٠٠ سم"],
      [cartouche, zodiac, shahada, kursi],
    ],
    [
      ["pharaoh", "ancient writing", "الهيروغليفية", "لوحة فرعونية", "قدماء المصريين"],
      [cartouche, zodiac, ankh, horus],
    ],
    [
      [
        "gift for mum",
        "Father's Day",
        "wedding gift",
        "30 × 40 cm",
        "hand painted papyrus",
        "gift for my daughter",
        "all pieces",
        "natural papyrus",
        "هدية لأمي",
        "هدية للوالدين",
        "هدية للمعلم",
        "مقاس كبير",
        "ديكورات",
        "بردي طبيعي",
        "بردي أصلي",
        "تابلوه",
      ],
      sampleSlugs,
    ],
  ])("%j finds the right pieces", (searches, slugs) => {
    for (const words of searches) {
      const { found, hasAllWords } = searchSamples(words, "en")
      expect(new Set(found.map(({ slug }) => slug)), words).toEqual(new Set(slugs))
      expect(hasAllWords, words).toBe(true)
    }
  })

  it.each([
    "scarab",
    "certificate",
    "wedding invitation",
    "christian",
    "papyrus necklace",
    "هرم",
    "دعوة زفاف",
  ])("%j does not find pieces that are something else", (words) => {
    expect(searchSamples(words, "ar").found).toEqual([])
  })

  it("finds the same pieces from both languages, each in its own", () => {
    expect(searchSamples("horus", "ar").found[0]?.name).toBe("عين حورس")
    expect(searchSamples("حورس", "en").found[0]?.name).toBe("Eye of Horus")
  })
})
