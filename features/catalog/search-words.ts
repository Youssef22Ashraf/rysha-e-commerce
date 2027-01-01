import { locales, type Translated } from "@/core/locale"
import type { CollectionSlug, Product, Subject } from "@/core/product"
import type { SearchText } from "@/core/search"

import { collectionsIn } from "./collections"
import { catalogText } from "./text"

interface SearchablePiece extends Pick<Product, "collection" | "subject" | "sizes"> {
  readonly text: Translated<Pick<Product, "name" | "description">>
  readonly artist: Translated<string>
  readonly searchWords?: string
}

/** Has every language at once, so a visitor of the English pages can search in Arabic and the other way round. */
export function searchTextOf({
  text,
  artist,
  collection,
  subject,
  sizes,
  searchWords = "",
}: SearchablePiece): SearchText {
  const words = locales.flatMap((locale) => [
    text[locale].description,
    artist[locale],
    catalogText[locale].subject[subject],
    ...collectionsIn(locale).flatMap(({ slug, name }) => (slug === collection ? [name] : [])),
  ])
  return {
    name: locales.map((locale) => text[locale].name).join(" "),
    words: [
      ...words,
      ...sizes.map(({ id, widthCm, heightCm }) => `${id} ${heightCm}x${widthCm} ${widthCm} ${heightCm}`),
      searchWords,
      forSubject[subject],
      forCollection[collection],
      forEveryPiece,
    ].join(" "),
  }
}

/*
 * The rest are words that visitors may search for, although our texts do not have them. Nobody sees these.
 * A new word must be true for the pieces, and must not begin like a word that people search for: with "خطوبة"
 * (engagement) in the first list, "خط" (calligraphy) would find every piece.
 */

const forEveryPiece = `
  Rysha papyrus papyri paper art artist artwork painting painted picture poster drawing hanging
  original real genuine authentic natural aged piece handmade handcrafted hand made Egypt Egyptian Cairo small large big new
  wall decor decoration home house living room bedroom office
  gift present souvenir day wedding anniversary graduation housewarming Valentine
  her him family friend couple mother mum mom father dad parents wife husband girlfriend boyfriend
  sister brother daughter son grandma grandmother grandpa grandfather teacher boss
  ريشة بردي بردية برديات ورق فن فني فنان لوحة لوحات تابلوه صورة رسم رسمة رسومات مرسوم جدارية أصلي حقيقي طبيعي
  يدوي شغل صنع مصنوع مصر مصري القاهرة صغير كبير جديد
  حائط جدار ديكور بيت منزل شقة صالون غرفة مكتب
  هدية هدايا تذكار عيد حب زواج جواز زفاف فرح عروسة نجاح صديق صاحبتي
  أم أمي والدتي أب أبي والدي الوالدين زوجة زوجتي مراتي زوجي جوزي أختي أخويا بنتي ابني حماتي معلم مدير
`

const forCollection: Readonly<Record<CollectionSlug, string>> = {
  pharaonic: `
    pharaoh faraon ancient hieroglyphs hieroglyphics hieroglifics writing letters kemet history
    فرعون فراعنة فرعونية قديم قدماء المصريين هيروغليفي حروف تاريخ حضارة
  `,
  islamic: `
    Islam Muslim Allah religious prayer blessing baraka dua Ramadan Kareem Eid Mubarak Hajj Umrah nikah
    Arabic calligraphy script writing letters
    إسلام مسلم الله لله ديني دعاء أدعية بركة رمضان كريم عيد مبارك سعيد الفطر الأضحى حج عمرة خط خطوط عربي عربية كتابة حروف
  `,
}

const forSubject: Readonly<Record<Subject, string>> = {
  names: `
    name cartush personalised personalized custom customised customized
    اسم اسمي باسمي اكتب كتابة خرطوش
  `,
  symbols: "symbol sign amulet charm talisman رمز علامة تميمة",
  sky: `
    stars constellations sign astrology astronomy horoscope birthday
    نجوم نجم برج برجي برجك أبراج فلك فلكي ميلاد
  `,
  places: "maps country city cities خرائط بلد مدينة مدن",
  quran: "Koran Koranic Coran holy ayah ayat surah sura verse قرآن كريم آية سورة مصحف",
  faith: "belief إيمان",
}
