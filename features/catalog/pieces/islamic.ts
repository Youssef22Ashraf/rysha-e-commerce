import { translated } from "@/core/locale"

import { across, asHighAsADoor, upright, type Piece } from "./piece"

export const islamicPieces: readonly Piece[] = [
  {
    slug: "arch-of-the-99-names",
    text: translated({
      en: {
        name: "Arch of the 99 Names",
        description:
          "A prayer arch inside a frame of the 99 Names of Allah. Surah Al-Ikhlas runs across it, and Ayatul Kursi, the Throne Verse, stands between its columns. Bands of glitter catch the light.",
      },
      ar: {
        name: "محراب الأسماء الحسنى",
        description:
          "محراب يحيط به إطار من أسماء الله الحسنى، وفي عرضه سورة الإخلاص، وبين عموديه آية الكرسي. وفي خطوطه بريق يلمع مع الضوء.",
      },
    }),
    collection: "islamic",
    subject: "quran",
    searchWords: `
      mihrab mosque gate door ninety nine Asma ul Husna Ayat al-Kursi Ayatulkursi Ikhlas Qul huwa Allahu ahad silver glitter
      مسجد باب تسعة وتسعون 99 قل هو الله أحد فضي لامع
    `,
    sizes: [...upright([69_99, 89_99, 129_99, 159_99]), asHighAsADoor(299_99)],
    photo: {
      src: "/products/arch-of-the-99-names.jpg",
      width: 1070,
      height: 1453,
      alt: translated({
        en: "Papyrus with an arch in red, orange and silver. Small boxes with the Names of Allah run around it, and verses in black letters fill its middle",
        ar: "بردية عليها محراب بالأحمر والبرتقالي والفضي. تدور حوله مربعات صغيرة فيها أسماء الله، وتملأ وسطه آيات بحروف سوداء",
      }),
    },
    morePhotos: [
      {
        src: "/products/arch-of-the-99-names-aged.jpg",
        width: 874,
        height: 1278,
        alt: translated({
          en: "The same arch in silver, pale green and coral on dark brown papyrus",
          ar: "المحراب نفسه بالفضي والأخضر الفاتح والمرجاني على بردي بني داكن",
        }),
        caption: translated({ en: "On aged papyrus", ar: "على بردي معتّق" }),
      },
      {
        src: "/products/arch-of-the-99-names-long.jpg",
        width: 540,
        height: 1140,
        alt: translated({
          en: "The same arch, much higher, in turquoise, yellow and orange, with one more surah in it",
          ar: "المحراب نفسه أطول بكثير، بالفيروزي والأصفر والبرتقالي، وفيه سورة أخرى",
        }),
        caption: translated({ en: "As high as a door", ar: "بارتفاع باب" }),
        sizeId: "100x200",
      },
      {
        src: "/products/arch-of-the-99-names-video.jpg",
        film: "/products/arch-of-the-99-names.mp4",
        width: 464,
        height: 832,
        alt: translated({
          en: "The same arch in pink, blue and gold, seen from nearby",
          ar: "المحراب نفسه بالوردي والأزرق والذهبي، من قرب",
        }),
        caption: translated({ en: "The glitter in moving light", ar: "البريق في ضوء متحرك" }),
      },
    ],
    isNew: true,
    isFeatured: true,
  },
  {
    slug: "islamic-calligraphy-shahada",
    text: translated({
      en: {
        name: "The Shahada and the Two Holy Mosques",
        description:
          "The Kaaba and the green dome of the Prophet’s Mosque, and under them the Shahada: there is no god but Allah, Muhammad is the Messenger of Allah.",
      },
      ar: {
        name: "الشهادتان والحرمان الشريفان",
        description:
          "الكعبة المشرفة والقبة الخضراء للمسجد النبوي، وتحتهما الشهادتان: لا إله إلا الله، محمد رسول الله.",
      },
    }),
    collection: "islamic",
    subject: "faith",
    searchWords: `
      Shahadah chahada kalima tawheed la ilaha illa Allah illallah Muhammad Mohamed prophet calligraphy
      rasul rasool rasulullah Kaba Kabah Makkah Mecca Madinah Medina Nabawi
      النبي توحيد مكة المدينة المنورة كعبة
    `,
    sizes: upright([54_99, 74_99, 114_99, 139_99]),
    photo: {
      src: "/products/shahada-and-two-holy-mosques.jpg",
      width: 770,
      height: 1100,
      alt: translated({
        en: "Papyrus with the black Kaaba behind a green dome and a minaret. Two lines of large black letters stand under them, on a green, yellow and red pattern in a wide border of leaves",
        ar: "بردية فيها الكعبة السوداء خلف قبة خضراء ومئذنة، وتحتها سطران بحروف سوداء كبيرة على نقش أخضر وأصفر وأحمر في إطار عريض من أوراق الشجر",
      }),
    },
    isNew: true,
    isFeatured: true,
  },
  {
    slug: "quranic-verse-ayatul-kursi",
    text: translated({
      en: {
        name: "Ayatul Kursi in a Circle",
        description:
          "The first words of the Throne Verse stand in the middle, and the rest of the verse runs around them in a ring, like rays around the sun.",
      },
      ar: {
        name: "آية الكرسي في دائرة",
        description: "تتوسط اللوحة أول كلمات آية الكرسي، وتدور بقية الآية حولها في حلقة، كالأشعة حول الشمس.",
      },
    }),
    collection: "islamic",
    subject: "quran",
    searchWords: `
      Ayat al-Kursi Ayet Ayetel Ayatulkursi Alkursi Korsy Qursi Baqarah protection round medallion
      آيةالكرسي البقرة حماية تحصين حسد الله لا إله إلا هو الحي القيوم مستديرة
    `,
    sizes: upright([59_99, 79_99, 119_99, 149_99]),
    photo: {
      src: "/products/ayatul-kursi-circle.jpg",
      width: 1123,
      height: 1409,
      alt: translated({
        en: "Papyrus with a large circle. Black letters run around a red ring, and inside it stands the word Allah on a green and turquoise pattern",
        ar: "بردية عليها دائرة كبيرة. تدور الحروف السوداء حول حلقة حمراء، وفي داخلها لفظ الجلالة على نقش أخضر وفيروزي",
      }),
    },
    isFeatured: true,
  },
  {
    slug: "surah-al-fatiha",
    text: translated({
      en: {
        name: "Surah Al-Fatiha",
        description:
          "The opening surah of the Quran on a golden ground. Its first verse is written large, and a border of blue palmettes and green leaves runs around it.",
      },
      ar: {
        name: "سورة الفاتحة",
        description:
          "فاتحة الكتاب على أرضية ذهبية. كُتبت آيتها الأولى بخط كبير، ويحيط بها إطار من المراوح النخيلية الزرقاء والأوراق الخضراء.",
      },
    }),
    collection: "islamic",
    subject: "quran",
    searchWords: `
      Fatihah Fatha opening Alhamdulillah al hamdu lillahi rabbil alamin Bismillah
      الحمد لله رب العالمين بسم الله الرحمن الرحيم أم الكتاب السبع المثاني
    `,
    sizes: across([59_99, 79_99, 119_99, 149_99]),
    photo: {
      src: "/products/surah-al-fatiha.jpg",
      width: 1129,
      height: 840,
      alt: translated({
        en: "Wide papyrus with the surah in black letters with gold glitter on a golden ground, inside two borders of blue, red and green flowers, signed below",
        ar: "بردية عريضة كُتبت عليها السورة بحروف سوداء فيها بريق ذهبي على أرضية ذهبية، داخل إطارين من الزهور الزرقاء والحمراء والخضراء، وتحتها التوقيع",
      }),
    },
    isNew: true,
    isFeatured: true,
  },
  {
    slug: "99-names-of-allah",
    text: translated({
      en: {
        name: "The 99 Names of Allah",
        description:
          "Each Name has its own circle, in orange or gold. In the middle it says: He is Allah, there is no god but He.",
      },
      ar: {
        name: "أسماء الله الحسنى",
        description: "لكل اسم دائرته، بالبرتقالي أو الذهبي، وفي الوسط: هو الله الذي لا إله إلا هو.",
      },
    }),
    collection: "islamic",
    subject: "faith",
    searchWords: `
      ninety nine Asma ul Husna Asmaul Husna al-Rahman al-Rahim
      تسعة وتسعون 99 الرحمن الرحيم
    `,
    sizes: upright([59_99, 79_99, 119_99, 149_99]),
    photo: {
      src: "/products/99-names-of-allah.jpg",
      width: 1098,
      height: 1499,
      alt: translated({
        en: "Papyrus with rows of orange and golden circles, a Name of Allah in each, around an orange shape with rounded points",
        ar: "بردية عليها صفوف من الدوائر البرتقالية والذهبية، في كل دائرة اسم من أسماء الله، حول شكل برتقالي مفصص",
      }),
    },
    morePhotos: [
      {
        src: "/products/99-names-of-allah-corner.jpg",
        width: 869,
        height: 496,
        alt: translated({
          en: "The edge of the sheet. The strips of the papyrus show in the light, beside circles with the Names of Allah",
          ar: "حافة الورقة. تظهر شرائح البردي في الضوء، بجانب دوائر فيها أسماء الله الحسنى",
        }),
        caption: translated({ en: "The papyrus in the light", ar: "البردي في الضوء" }),
      },
    ],
    isNew: true,
    isFeatured: true,
  },
  {
    slug: "ayatul-kursi-kufic",
    text: translated({
      en: {
        name: "Ayatul Kursi in Kufic Letters",
        description:
          "The Throne Verse in angular Kufic letters, one of the oldest ways to write Arabic. The ground goes from deep red to a bright light behind the words.",
      },
      ar: {
        name: "آية الكرسي بالخط الكوفي",
        description:
          "آية الكرسي بالخط الكوفي ذي الزوايا، وهو من أقدم الخطوط العربية. وتتدرج الأرضية من الأحمر العميق إلى نور ساطع خلف الكلمات.",
      },
    }),
    collection: "islamic",
    subject: "quran",
    searchWords: `
      Ayat al-Kursi Ayet Ayetel Ayatulkursi Alkursi Korsy Qursi Baqarah protection kufi script
      آيةالكرسي البقرة حماية تحصين حسد الله لا إله إلا هو الحي القيوم
    `,
    sizes: upright([59_99, 79_99, 119_99, 149_99]),
    photo: {
      src: "/products/ayatul-kursi-kufic.jpg",
      width: 560,
      height: 800,
      alt: translated({
        en: "Papyrus with nine lines of angular black letters on a red ground with a yellow light in the middle, and a knot in each corner",
        ar: "بردية عليها تسعة أسطر من الحروف السوداء ذات الزوايا على أرضية حمراء في وسطها نور أصفر، وفي كل ركن عقدة",
      }),
    },
    isNew: true,
    isFeatured: true,
  },
  {
    slug: "surah-an-nas",
    text: translated({
      en: {
        name: "Surah An-Nas",
        description:
          "The last surah of the Quran, a prayer for protection. Its first verse swings across a green and yellow pattern in large letters.",
      },
      ar: {
        name: "سورة الناس",
        description: "آخر سور القرآن، وهي دعاء بالحفظ. تمتد آيتها الأولى بحروف كبيرة على نقش أخضر وأصفر.",
      },
    }),
    collection: "islamic",
    subject: "quran",
    searchWords: `
      Nas Naas mankind Qul audhu birabbi protection Muawwidhat
      قل أعوذ برب الناس المعوذتين المعوذات حماية تحصين حسد
    `,
    sizes: upright([54_99, 74_99, 114_99, 139_99]),
    photo: {
      src: "/products/surah-an-nas.jpg",
      width: 674,
      height: 974,
      alt: translated({
        en: "Papyrus with the surah in black letters on a green and yellow pattern of circles, in a border of leaves that goes from red to green",
        ar: "بردية كُتبت عليها السورة بحروف سوداء على نقش دوائر أخضر وأصفر، في إطار من أوراق الشجر يتدرج من الأحمر إلى الأخضر",
      }),
    },
  },
  {
    slug: "surah-al-ikhlas",
    text: translated({
      en: {
        name: "Surah Al-Ikhlas",
        description:
          "Say: He is Allah, the One. The first verse stands tall in the middle, and the rest of the surah curves under it.",
      },
      ar: {
        name: "سورة الإخلاص",
        description: "قل هو الله أحد. تقف الآية الأولى عالية في الوسط، وتنحني بقية السورة تحتها.",
      },
    }),
    collection: "islamic",
    subject: "quran",
    searchWords: "Ikhlaas Qul huwa Allahu ahad sincerity الصمد توحيد",
    sizes: across([54_99, 74_99, 114_99, 139_99]),
    photo: {
      src: "/products/surah-al-ikhlas.jpg",
      width: 620,
      height: 410,
      alt: translated({
        en: "Wide papyrus with the surah in black letters on an orange ground with a white light across the middle, in a border of leaves",
        ar: "بردية عريضة كُتبت عليها السورة بحروف سوداء على أرضية برتقالية يمر في وسطها نور أبيض، في إطار من أوراق الشجر",
      }),
    },
  },
]
