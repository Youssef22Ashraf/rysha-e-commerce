import { describe, expect, it } from "vitest"

import { sampleSlugs, searchSamples } from "./sample-products"

const cartouche = "pharaonic-cartouche-lotus"
const zodiac = "the-zodiac"
const ankh = "ankh-key-of-life"
const horus = "eye-of-horus"
const scarab = "scarab-and-two-names"
const map = "map-of-egypt"
const pharaonic = [cartouche, zodiac, ankh, horus, scarab, map]

const arch = "arch-of-the-99-names"
const shahada = "islamic-calligraphy-shahada"
const kursi = "quranic-verse-ayatul-kursi"
const kursiKufic = "ayatul-kursi-kufic"
const fatiha = "surah-al-fatiha"
const nas = "surah-an-nas"
const ikhlas = "surah-al-ikhlas"
const names = "99-names-of-allah"
const quran = [arch, kursi, kursiKufic, fatiha, nas, ikhlas]
const islamic = [...quran, shahada, names]

describe("what visitors search for", () => {
  it.each([
    // The words of the Throne Verse are also on the arch.
    [
      [
        "ayat al kursi",
        "ayat el korsi",
        "Ayat-ul-Kursi",
        "ayatulkursi",
        "throne verse",
        "اية الكرسى",
        "ايه الكرسي",
      ],
      [kursi, kursiKufic, arch],
    ],
    [
      ["ayet el korsy", "الله لا إله إلا هو الحي القيوم"],
      [kursi, kursiKufic],
    ],
    [["koran", "holy quran", "القرآن الكريم"], quran],
    [["fatiha", "الفاتحة", "سورة الفاتحة"], [fatiha]],
    [
      ["ikhlas", "الاخلاص", "قل هو الله احد"],
      [ikhlas, arch],
    ],
    [["an nas", "الناس", "المعوذتين"], [nas]],
    [
      ["99 names", "names of allah", "اسماء الله الحسنى", "الاسماء الحسنى"],
      [names, arch],
    ],
    [["asmaul husna"], [names]],
    [
      [
        "shahadah",
        "la ilaha illallah muhammad rasul allah",
        "الشهادتين",
        "محمد رسول الله",
        "kaaba",
        "الكعبة",
        "مكة",
        "medina",
        "المسجد النبوي",
      ],
      [shahada],
    ],
    [["eye of the horus", "eye of ra", "wadjet", "evil eye", "Ra's eye", "عين حورص", "رع"], [horus]],
    [["egyptian gods"], [horus, zodiac]],
    [["key of life", "anhk", "ankhs", "مفتاح الحياه"], [ankh]],
    [
      ["zodiak", "star sign", "birthday gift", "scorpio", "Pisces", "برج العقرب", "عيد ميلاد", "برجي"],
      [zodiac],
    ],
    [["lotos", "زهرة اللوتس"], [cartouche]],
    [
      ["cartuche", "اكتب اسمي"],
      [cartouche, scarab],
    ],
    [["scarab", "الجعران"], [scarab]],
    [["map", "nile", "pyramids", "هرم", "الاهرامات", "خريطة مصر"], [map]],
    [["islamic gift", "eid mubarak", "رمضان كريم", "خط عربي", "لوحات اسلامية", "بركة"], islamic],
    [["100 × 200 cm", "100x200", "١٠٠ × ٢٠٠ سم"], [arch]],
    [["pharaoh", "ancient writing", "الهيروغليفية", "لوحة فرعونية", "قدماء المصريين"], pharaonic],
    [
      [
        "gift for mum",
        "Father's Day",
        "wedding gift",
        "30 × 40 cm",
        "70 x 100",
        "size 70x100cm",
        "٧٠ × ١٠٠ سم",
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

  it.each(["certificate", "wedding invitation", "christian", "papyrus necklace", "قلادة", "دعوة زفاف"])(
    "%j does not find pieces that are something else",
    (words) => {
      expect(searchSamples(words, "ar").found).toEqual([])
    },
  )

  it("finds the same pieces from both languages, each in its own", () => {
    expect(searchSamples("horus", "ar").found[0]?.name).toBe("عين حورس")
    expect(searchSamples("حورس", "en").found[0]?.name).toBe("Eye of Horus")
  })
})
