import { translated } from "@/core/locale"

import { across, upright, type Piece } from "./piece"

export const pharaonicPieces: readonly Piece[] = [
  {
    slug: "pharaonic-cartouche-lotus",
    text: translated({
      en: {
        name: "Pharaonic Cartouche & Lotus",
        description:
          "A Pharaonic cartouche surrounded by lotus flowers, the ancient Egyptian symbol of rebirth and regeneration.",
      },
      ar: {
        name: "خرطوش فرعوني وزهور اللوتس",
        description: "خرطوش فرعوني تحيط به زهور اللوتس، رمز البعث والتجدد عند المصريين القدماء.",
      },
    }),
    collection: "pharaonic",
    subject: "names",
    searchWords: "flower loto winged sun kartusche kartouche زهرة وردة شمس",
    sizes: upright([49_99, 69_99, 109_99, 129_99]),
    hasCartouche: true,
    photo: {
      src: "/products/pharaonic-cartouche-lotus.jpg",
      width: 620,
      height: 620,
      isRoom: true,
      alt: translated({
        en: "Framed papyrus with an empty cartouche ringed by hieroglyph letters, under a winged sun and between two lotus flowers",
        ar: "بردية في إطار، فيها خرطوش فارغ حوله حروف هيروغليفية، تحت قرص شمس مجنح وبين زهرتي لوتس",
      }),
    },
    isFeatured: true,
  },
  {
    slug: "the-zodiac",
    text: translated({
      en: {
        name: "The Zodiac",
        description:
          "The sky from a ceiling of the ancient temple of Dendera: the signs of the zodiac on deep blue, in a circle that twelve figures hold up with their hands.",
      },
      ar: {
        name: "دائرة الأبراج",
        description:
          "السماء كما تظهر على أحد أسقف معبد دندرة القديم: الأبراج على أزرق عميق، في دائرة يرفعها اثنا عشر شكلًا بأيديهم.",
      },
    }),
    collection: "pharaonic",
    subject: "sky",
    searchWords: `
      Dandara zodiaque Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces gods
      زودياك الحمل الثور الجوزاء السرطان الأسد العذراء الميزان العقرب القوس الجدي الدلو الحوت
    `,
    sizes: upright([59_99, 79_99, 119_99, 149_99]),
    photo: {
      src: "/products/the-zodiac.jpg",
      width: 1123,
      height: 1458,
      alt: translated({
        en: "Papyrus with the round zodiac of Dendera. Golden figures stand on a blue sky that is light in the middle, and gods and goddesses around it hold it up",
        ar: "بردية فيها دائرة أبراج دندرة. أشكال ذهبية على سماء زرقاء فاتحة في الوسط، وحولها آلهة وإلهات يرفعونها",
      }),
    },
    isFeatured: true,
  },
  {
    slug: "scarab-and-two-names",
    text: translated({
      en: {
        name: "Scarab and Two Names",
        description:
          "A winged scarab above a row of lotus flowers, between two empty golden cartouches. They have room for two names, for example of a couple. Write both names to us with your order.",
      },
      ar: {
        name: "الجعران واسمان",
        description:
          "جعران مجنح فوق صف من زهور اللوتس، بين خرطوشين ذهبيين فارغين يتسعان لاسمين، مثل اسمي زوجين. اكتب لنا الاسمين مع طلبك.",
      },
    }),
    collection: "pharaonic",
    subject: "names",
    searchWords: `
      beetle khepri Tutankhamun Tutankhamen winged sun double couple husband wife bride groom
      خنفساء خنفسة توت عنخ آمون شمس عريس عروسة
    `,
    sizes: across([54_99, 74_99, 114_99, 139_99]),
    photo: {
      src: "/products/scarab-and-two-names.jpg",
      width: 1100,
      height: 690,
      alt: translated({
        en: "Wide papyrus with a blue winged scarab above a row of lotus flowers, a golden cartouche ringed by letters on each side, and a winged sun between two heads of a king",
        ar: "بردية عريضة فيها جعران أزرق مجنح فوق صف من زهور اللوتس، وعلى كل جانب خرطوش ذهبي حوله حروف، وفي الأعلى شمس مجنحة بين رأسي ملك",
      }),
    },
    morePhotos: [
      {
        src: "/products/scarab-and-two-names-corner.jpg",
        width: 528,
        height: 338,
        alt: translated({
          en: "Lotus flowers with blue, red and green leaves above a golden bowl that shines",
          ar: "زهور لوتس بأوراق زرقاء وحمراء وخضراء فوق إناء ذهبي لامع",
        }),
        caption: translated({ en: "Gold and glitter", ar: "الذهبي واللمعان" }),
      },
    ],
    isNew: true,
    isFeatured: true,
  },
  {
    slug: "map-of-egypt",
    text: translated({
      en: {
        name: "Map of Egypt",
        description:
          "The Nile from Abu Simbel to the sea, with pyramids, temples, kings and queens, and the names of the places. A memory of a journey through Egypt.",
      },
      ar: {
        name: "خريطة مصر",
        description:
          "النيل من أبو سمبل إلى البحر، وحوله الأهرامات والمعابد والملوك والملكات وأسماء الأماكن. ذكرى لكل من زار مصر.",
      },
    }),
    collection: "pharaonic",
    subject: "places",
    searchWords: `
      travel trip tourist Nefertiti Giza pyramid Luxor Aswan Sinai Hurghada Sharm Saqqara Alexandria Fayoum Edfu
      سياحة رحلة سائح نفرتيتي الجيزة هرم الأقصر أسوان سيناء الغردقة شرم سقارة الإسكندرية الفيوم إدفو
    `,
    sizes: upright([54_99, 74_99, 114_99, 139_99]),
    photo: {
      src: "/products/map-of-egypt.jpg",
      width: 920,
      height: 1380,
      alt: translated({
        en: "Golden papyrus with a map of Egypt. The green Nile runs through it, and pictures of pyramids, temples, kings and queens stand beside the names of the places",
        ar: "بردية ذهبية عليها خريطة مصر. يمر فيها النيل باللون الأخضر، وبجانب أسماء الأماكن رسوم للأهرامات والمعابد والملوك والملكات",
      }),
    },
    isNew: true,
    isFeatured: true,
  },
  {
    slug: "ankh-key-of-life",
    text: translated({
      en: {
        name: "Ankh (Key of Life)",
        description: "The Ankh, or Key of Life, is the hieroglyph for life and immortality.",
      },
      ar: {
        name: "مفتاح الحياة (عنخ)",
        description: "العنخ، أو مفتاح الحياة، هو العلامة الهيروغليفية التي ترمز إلى الحياة والخلود.",
      },
    }),
    collection: "pharaonic",
    subject: "symbols",
    searchWords: "anhk ahnk anch crux ansata cross أنخ صليب",
    sizes: upright([44_99, 64_99, 104_99, 124_99]),
  },
  {
    slug: "eye-of-horus",
    text: translated({
      en: {
        name: "Eye of Horus",
        description:
          "The Eye of Horus, an ancient Egyptian symbol of protection, royal power and good health.",
      },
      ar: {
        name: "عين حورس",
        description: "عين حورس، رمز الحماية والقوة الملكية والصحة عند المصريين القدماء.",
      },
    }),
    collection: "pharaonic",
    subject: "symbols",
    searchWords:
      "wadjet wedjat udjat oudjat Ra Ra's Re god gods falcon hawk protect evil أوجات وجات رع إله صقر حسد",
    sizes: upright([49_99, 69_99, 109_99, 129_99]),
  },
]
