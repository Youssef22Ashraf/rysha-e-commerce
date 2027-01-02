import { countInArabic, translated } from "@/core/locale"
import type { Papyrus, ProductSize, Subject } from "@/core/product"
import type { FilterName, priceRanges, SortOrder } from "@/core/product-filter"

type Measures = Pick<ProductSize, "widthCm" | "heightCm">
type PriceRangeId = (typeof priceRanges)[number]["id"]

/** How the shop, the cart and the order speak about a piece. */
export const pieceText = translated({
  en: {
    by: (artist: string) => `By ${artist}`,
    isNew: "New",
    photoSoon: "Photo coming soon",
    from: "From",
    pieces: (count: number) => (count === 1 ? "1 piece" : `${count} pieces`),
    sizes: (count: number) => `${count} sizes`,
    size: ({ widthCm, heightCm }: Measures) => `${widthCm} × ${heightCm} cm`,
    papyrus: { natural: "natural papyrus", aged: "aged papyrus" } satisfies Record<Papyrus, string>,
  },
  ar: {
    by: (artist) => `للفنان ${artist}`,
    isNew: "جديد",
    photoSoon: "الصورة قريبًا",
    from: "من",
    pieces: (count) =>
      countInArabic(count, {
        none: "لا توجد قطع",
        one: "قطعة واحدة",
        two: "قطعتان",
        few: (count) => `${count} قطع`,
        many: (count) => `${count} قطعة`,
        hundreds: (count) => `${count} قطعة`,
      }),
    sizes: (count) =>
      countInArabic(count, {
        none: "لا توجد مقاسات",
        one: "مقاس واحد",
        two: "مقاسان",
        few: (count) => `${count} مقاسات`,
        many: (count) => `${count} مقاسًا`,
        hundreds: (count) => `${count} مقاس`,
      }),
    size: ({ widthCm, heightCm }) => `${widthCm} × ${heightCm} سم`,
    papyrus: { natural: "بردي طبيعي", aged: "بردي معتّق" },
  },
})

/** The photo of a piece, large enough to fill the screen. */
export const photoText = translated({
  en: {
    lookCloser: "Look closer",
    more: "More photos",
    play: (name: string) => `Play the film: ${name}`,
    pause: (name: string) => `Stop the film: ${name}`,
    photoOf: (name: string) => `Photo: ${name}`,
    enlarge: "Enlarge",
    showWhole: "Show the whole photo",
    keys: "Plus and minus change the size of the photo, and the arrow keys move it.",
  },
  ar: {
    lookCloser: "شاهد عن قرب",
    more: "صور أخرى",
    play: (name) => `شغّل الفيلم: ${name}`,
    pause: (name) => `أوقف الفيلم: ${name}`,
    photoOf: (name) => `صورة: ${name}`,
    enlarge: "كبّر الصورة",
    showWhole: "اعرض الصورة كاملة",
    keys: "مفتاحا الزائد والناقص يغيّران حجم الصورة، والأسهم تحرّكها.",
  },
})

/** The shop, the collections and the page of a piece. */
export const catalogText = translated({
  en: {
    title: "All pieces",
    description: "Every Rysha piece on papyrus. Choose by collection, subject, size or price.",
    pieces: "Pieces",
    nothingFits: "No piece fits all of these choices.",
    searchTitle: (words: string) => `Search: ${words}`,
    hasSomeWords: "No piece has all of these words. Here is what comes closest.",
    nothingFound: "No piece matches your search.",
    nothingFoundHint:
      "Try another word, or tell us what you would like. We also make certificates, invitations, menus and other pieces to order.",
    somethingElse:
      "Looking for something else? We also make certificates, invitations, menus and other pieces to order.",
    showAll: "Show all pieces",
    filterCollection: "Filter by size or price",
    filters: "Filters",
    clearFilters: "Clear filters",
    show: (count: number) => (count === 1 ? "Show 1 piece" : `Show ${count} pieces`),
    sortBy: "Sort by",
    sort: {
      featured: "Featured",
      "price-low": "Price, low to high",
      "price-high": "Price, high to low",
    } satisfies Record<SortOrder, string>,
    filter: {
      collection: "Collection",
      subject: "Subject",
      size: "Size",
      price: "Price",
    } satisfies Record<FilterName, string>,
    subject: {
      names: "Names and cartouches",
      symbols: "Symbols",
      sky: "Sky and zodiac",
      places: "Maps and places",
      quran: "Quran verses",
      faith: "Words of faith",
    } satisfies Record<Subject, string>,
    priceRange: {
      "under-50": "Under $50",
      "50-to-100": "$50 to $100",
      "from-100": "$100 and over",
    } satisfies Record<PriceRangeId, string>,
    howBig: "How big is each size?",
    howBigHint: "Every sheet is drawn to scale above a sofa two metres wide. Press one to choose its size.",
    otherSize: "We also make other sizes. Tell us the width and the height of your wall.",
    askForSize: "Ask for your size",
    orderSize: "Order this size",
    related: "You may also like",
  },
  ar: {
    title: "كل القطع",
    description: "كل قطع ريشة على البردي. اختر حسب المجموعة أو الموضوع أو المقاس أو السعر.",
    pieces: "القطع",
    nothingFits: "لا توجد قطعة تناسب كل هذه الاختيارات.",
    searchTitle: (words) => `بحث: ${words}`,
    hasSomeWords: "لا توجد قطعة فيها كل هذه الكلمات. وهذه أقرب القطع إليها.",
    nothingFound: "لا توجد قطعة تطابق بحثك.",
    nothingFoundHint:
      "جرّب كلمة أخرى، أو أخبرنا بما تريده. نصنع أيضًا الشهادات والدعوات وقوائم الطعام وغيرها حسب الطلب.",
    somethingElse: "تبحث عن شيء آخر؟ نصنع أيضًا الشهادات والدعوات وقوائم الطعام وغيرها حسب الطلب.",
    showAll: "اعرض كل القطع",
    filterCollection: "اختر حسب المقاس أو السعر",
    filters: "تصفية",
    clearFilters: "ألغِ التصفية",
    show: (count) =>
      countInArabic(count, {
        none: "إغلاق (لا توجد قطع)",
        one: "اعرض قطعة واحدة",
        two: "اعرض قطعتين",
        few: (count) => `اعرض ${count} قطع`,
        many: (count) => `اعرض ${count} قطعة`,
        hundreds: (count) => `اعرض ${count} قطعة`,
      }),
    sortBy: "ترتيب حسب",
    sort: {
      featured: "المختارة أولًا",
      "price-low": "السعر: من الأقل إلى الأعلى",
      "price-high": "السعر: من الأعلى إلى الأقل",
    },
    filter: { collection: "المجموعة", subject: "الموضوع", size: "المقاس", price: "السعر" },
    subject: {
      names: "أسماء وخراطيش",
      symbols: "رموز",
      sky: "السماء والأبراج",
      places: "خرائط وأماكن",
      quran: "آيات قرآنية",
      faith: "عبارات إيمانية",
    },
    priceRange: {
      "under-50": "أقل من 50 دولارًا",
      "50-to-100": "من 50 إلى 100 دولار",
      "from-100": "100 دولار فأكثر",
    },
    howBig: "ما حجم كل مقاس؟",
    howBigHint: "كل ورقة مرسومة بحجمها النسبي فوق أريكة عرضها متران. اضغط على واحدة لتختار مقاسها.",
    otherSize: "نصنع مقاسات أخرى أيضًا. أخبرنا بعرض جدارك وارتفاعه.",
    askForSize: "اطلب مقاسك",
    orderSize: "اطلب هذا المقاس",
    related: "قد يعجبك أيضًا",
  },
})
