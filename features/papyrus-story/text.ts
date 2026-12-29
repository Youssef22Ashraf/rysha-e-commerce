import { translated } from "@/core/locale"

export const storyText = translated({
  en: {
    title: "How papyrus is made",
    description:
      "From a plant in the water to a finished picture: how papyrus is made, step by step, and how to tell a real sheet from a copy.",
    intro:
      "Egyptians wrote on papyrus five thousand years ago. Follow one stem from the water to the finished picture.",
    invitation: "From a plant to a picture",
    invitationText:
      "Every sheet begins in the water. Follow one stem of papyrus until it is ready to hang on your wall.",
    seeStory: "See how papyrus is made",
    /** Every step has its own scene in `tell-story.ts`. */
    steps: [
      {
        title: "A plant that stands in water",
        text: "Papyrus grows in marshes and at the edge of lakes, four or five metres high. Its stem is not round. It has three sides.",
      },
      {
        title: "Only the inside is used",
        text: "The stem is cut, and its green skin comes off. What stays is the pale inside.",
      },
      {
        title: "Long, thin strips",
        text: "The inside is cut into strips. They should all be about the same length and thickness.",
      },
      {
        title: "A few days in water",
        text: "The water softens the strips and wakes up the juice of the plant. That juice will be the glue.",
      },
      {
        title: "Two layers that cross",
        text: "One layer runs down, the other runs across it. Each strip covers the edge of the one before it by about a millimetre.",
      },
      {
        title: "Pressed until it is dry",
        text: "The sheet lies between cloths in a press, for a few days. The cloths are changed every day. When the sheet comes out, the two layers have become one.",
      },
      {
        title: "Then come the colours",
        text: "In our workshop, we lay a stencil on the sheet and spray one colour by hand. We do the same with the next colour, and the next, until the plant is back, as a picture.",
      },
    ],
    historyTitle: "Forgotten, and found again",
    history: [
      { year: "About 3000 BC", text: "Egyptians already write on papyrus." },
      {
        year: "About 2560 BC",
        text: "Merer, an official, keeps a diary of the boats that bring stone for the Great Pyramid. It is the oldest papyrus with writing found so far.",
      },
      { year: "About AD 1100", text: "Paper has taken its place, and the craft is forgotten." },
      {
        year: "1960s",
        text: "Hassan Ragab, an Egyptian engineer, plants papyrus by the Nile again and finds out how to make sheets.",
      },
      {
        year: "1970s",
        text: "The farmers of al-Qaramous, a village in the Nile Delta, take up the craft. Hundreds of farms there come to live from papyrus.",
      },
    ],
    sources: "Where we read this",
  },
  ar: {
    title: "كيف يُصنع البردي",
    description:
      "من نبات في الماء إلى لوحة مكتملة: كيف يُصنع البردي خطوة بخطوة، وكيف تفرّق بين الورقة الأصلية والتقليد.",
    intro: "كتب المصريون على البردي قبل خمسة آلاف عام. تابع ساقًا واحدة من الماء حتى تصبح لوحة.",
    invitation: "من نبات إلى لوحة",
    invitationText: "كل ورقة بردي تبدأ في الماء. تابع ساقًا واحدة حتى تصبح جاهزة للتعليق على جدارك.",
    seeStory: "شاهد كيف يُصنع البردي",
    steps: [
      {
        title: "نبات يقف في الماء",
        text: "ينمو البردي في المستنقعات وعلى حواف البحيرات، ويصل ارتفاعه إلى أربعة أو خمسة أمتار. ساقه ليست مستديرة، بل لها ثلاثة أوجه.",
      },
      {
        title: "لا يُستخدم إلا اللب",
        text: "تُقطع الساق وتُزال قشرتها الخضراء، فيبقى اللب الفاتح.",
      },
      {
        title: "شرائح طويلة رفيعة",
        text: "يُقطع اللب إلى شرائح، ويجب أن تتقارب في الطول والسُّمك.",
      },
      {
        title: "بضعة أيام في الماء",
        text: "يليّن الماء الشرائح ويحرّك عصارة النبات. وهذه العصارة هي الصمغ الذي سيلصقها.",
      },
      {
        title: "طبقتان متقاطعتان",
        text: "طبقة بالطول وفوقها طبقة بالعرض. وتغطي كل شريحة حافة الشريحة التي قبلها بنحو مليمتر.",
      },
      {
        title: "الضغط حتى الجفاف",
        text: "تبقى الورقة بين قطع من القماش في مكبس بضعة أيام، ويُغيَّر القماش كل يوم. وعندما تخرج الورقة تكون الطبقتان قد أصبحتا واحدة.",
      },
      {
        title: "ثم يأتي دور الألوان",
        text: "في ورشتنا نضع شبلونة على الورقة ونرش لونًا واحدًا بأيدينا، ثم نضع الشبلونة التالية ونرش اللون التالي. وهكذا يعود النبات من جديد، لوحةً.",
      },
    ],
    historyTitle: "نُسي ثم عاد",
    history: [
      { year: "نحو 3000 ق.م", text: "المصريون يكتبون بالفعل على البردي." },
      {
        year: "نحو 2560 ق.م",
        text: "يسجل الموظف ميرر يوميات القوارب التي تنقل الحجارة لبناء الهرم الأكبر. وهي أقدم بردية مكتوبة عُثر عليها حتى الآن.",
      },
      { year: "نحو 1100 م", text: "حلّ الورق محل البردي، ونُسيت الحرفة." },
      {
        year: "ستينيات القرن العشرين",
        text: "يزرع المهندس المصري حسن رجب البردي على النيل من جديد، ويكتشف طريقة صنع الورق منه.",
      },
      {
        year: "سبعينيات القرن العشرين",
        text: "يتعلم مزارعو قرية القراموص في دلتا النيل الحرفة، ويصبح البردي مصدر دخل لمئات المزارع هناك.",
      },
    ],
    sources: "مصادرنا",
  },
})
