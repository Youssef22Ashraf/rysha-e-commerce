import { describe, expect, it } from "vitest"

import { search } from "./search"

const things = [
  { name: "Sun over the Nile النيل والشمس", words: "a golden papyrus with an ankh بردية فيها مفتاح الحياة" },
  { name: "Ankh عنخ", words: "papyrus, the key of life بردية مصرية" },
  { name: "Qur'ān: the Throne Verse آيَةُ الكُرْسِيّ", words: "papyrus with calligraphy بردية بالخط العربي" },
]

const find = (wanted: string) => search(things, wanted).found.map(({ name }) => name.split(/[ :]/)[0])

describe("search", () => {
  it("finds everything without words", () => {
    for (const wanted of ["", "  ", "?!"]) {
      expect(search(things, wanted)).toEqual({ found: things, hasAllWords: true })
    }
  })

  it.each([
    ["nile", "Sun"],
    ["Quran", "Qur'ān"],
    ["Qur’an", "Qur'ān"],
    ["QURʾĀN", "Qur'ān"],
    ["verse throne", "Qur'ān"],
    ["thro", "Qur'ān"],
    ["keys to the life", "Ankh"],
  ])("finds %j whatever its accents, capitals, order and ending", (wanted, name) => {
    expect(find(wanted)).toEqual([name])
    expect(search(things, wanted).hasAllWords).toBe(true)
  })

  it.each([
    ["آية الكرسي", "Qur'ān"],
    ["ايه الكرسى", "Qur'ān"],
    ["آیة الکرسی", "Qur'ān"],
    ["كــرسي", "Qur'ān"],
    ["خط عربي", "Qur'ān"],
    ["شمس", "Sun"],
    ["بالكرسي والآية", "Qur'ān"],
    ["المصري", "Ankh"],
  ])("finds %j however the Arabic is written", (wanted, name) => {
    expect(find(wanted)).toEqual([name])
    expect(search(things, wanted).hasAllWords).toBe(true)
  })

  it.each([
    ["للحائط", "حائط", "حاوط"],
    ["لأختي", "أختي", "أخوي"],
    ["والأب", "أب", "عين"],
    ["للأم", "أم", "عين"],
    ["ماء", "ما", "عين"],
    ["ٱسم", "اسم", "عين"],
    ["ربى", "ربي", "عين"],
    ["لحورص", "حورس", "عين"],
    ["بردية", "بردي", "برج"],
    ["مصريات", "مصري", "مصنع"],
    ["الوالدة", "والدتي", "الله"],
  ])("knows that %j is a form of %j, and not of %j", (wanted, name, other) => {
    const words = [name, other].map((name) => ({ name, words: "" }))
    expect(search(words, wanted)).toEqual({ found: [words[0]], hasAllWords: true })
  })

  it.each([
    ["trone", "Qur'ān"],
    ["thorne", "Qur'ān"],
    ["thronne", "Qur'ān"],
    ["threne", "Qur'ān"],
    ["calligrafy", "Qur'ān"],
    ["goldne", "Sun"],
    ["الكرصي", "Qur'ān"],
  ])("forgives the mistake in %j", (wanted, name) => {
    expect(find(wanted)).toEqual([name])
    expect(search(things, wanted).hasAllWords).toBe(true)
  })

  it.each(["niel", "sunk", "brone", "gxldxn", "2024", "kalligraphy", "cat", "قطة", "المقتني"])(
    "does not find %j",
    (wanted) => {
      expect(search(things, wanted)).toEqual({ found: [], hasAllWords: false })
    },
  )

  it("does not guess when something has the exact word", () => {
    const words = ["horse", "house"].map((name) => ({ name, words: "" }))
    expect(search(words, "horse").found).toEqual([words[0]])
  })

  it("puts things with the word in their name first", () => {
    expect(find("ankh")).toEqual(["Ankh", "Sun"])
    expect(find("papyrus")).toEqual(["Sun", "Ankh", "Qur'ān"])
  })

  it("finds what comes closest when nothing has all of the words", () => {
    expect(search(things, "golden ankh necklace")).toEqual({ found: [things[0]], hasAllWords: false })
    expect(find("sun throne")).toEqual(["Sun", "Qur'ān"])
    // The word with a mistake says less than the one that is really there.
    expect(find("ankh trone")).toEqual(["Ankh", "Sun"])
    // A word that is written twice does not count twice.
    expect(find("sun sun throne")).toEqual(["Sun", "Qur'ān"])
  })

  it("does not call something close because of a word that everything has", () => {
    expect(find("papyrus necklace")).toEqual([])
  })

  it("puts a whole word before a word that only begins like it", () => {
    const words = ["Ramses Ramadan", "Falcon Ra"].map((words) => ({ name: "", words }))
    expect(search(words, "ra").found).toEqual([words[1], words[0]])
  })

  it("counts small words only when there is nothing else", () => {
    expect(find("with")).toEqual(["Sun", "Qur'ān"])
    expect(find("the ankh of")).toEqual(["Ankh", "Sun"])
    // Someone who types "Allah" must not see an empty page on the way.
    expect(search([{ name: "Allah", words: "" }], "all").found).toHaveLength(1)
  })

  it.each([
    "70x100",
    "70 × 100 cm",
    "70*100",
    "70cmx100cm",
    "size 70 x 100",
    "مقاس 70سم×100سم",
    "٧٠ × ١٠٠ سم",
    "۷۰x۱۰۰",
  ])("reads the size %j", (wanted) => {
    const sheets = ["30x40", "70x100"].map((name) => ({ name, words: "" }))
    expect(search(sheets, wanted)).toEqual({ found: [sheets[1]], hasAllWords: true })
    expect(search(sheets, "70 × 101").found).toEqual([])
  })

  it("does not take the name of God apart", () => {
    const words = ["بسم الله", "لهب", "اللوتس"].map((name) => ({ name, words: "" }))
    for (const wanted of ["الله", "والله", "بالله"]) expect(search(words, wanted).found).toEqual([words[0]])
  })

  it("does not take a letter away that belongs to the word", () => {
    const words = ["فرعون", "رع"].map((name) => ({ name, words: "" }))
    expect(search(words, "رع").found).toEqual([words[1]])
    // "الوالدة" is the mother. Without her "و" she would look like "الله".
    expect(search([{ name: "الله", words: "" }], "الوالدة").found).toEqual([])
  })

  it("does not compare a wrong word with small words, or with the article of another word", () => {
    const words = ["الفرعوني", "التي", "إلى"].map((name) => ({ name, words: "" }))
    for (const wanted of ["الأصفر", "أختي", "أصلي"]) expect(search(words, wanted).found, wanted).toEqual([])
  })
})
