import { translated } from "@/core/locale"

/** On its own, because the browser needs these words and not the whole story. */
export const lightTestText = translated({
  en: {
    title: "Which one is real?",
    intro:
      "Some souvenirs are not made on papyrus at all, but on banana leaf. From the front, the two can look alike. Light from behind shows the difference, so you can try this with any sheet, at a window or a lamp.",
    holdToLight: "Hold them to the light",
    copy: { before: "One sheet", after: "Banana leaf", clue: "The lines run one way." },
    real: { before: "Another sheet", after: "Papyrus", clue: "Two layers of strips cross." },
  },
  ar: {
    title: "أيهما الحقيقية؟",
    intro:
      "بعض الهدايا التذكارية لا تُصنع من البردي أصلًا، بل من ورق الموز. ومن الأمام قد يتشابه الاثنان. أما الضوء من الخلف فيكشف الفرق، ويمكنك تجربة ذلك مع أي ورقة أمام نافذة أو مصباح.",
    holdToLight: "ارفعهما أمام الضوء",
    copy: { before: "ورقة", after: "ورق موز", clue: "الخطوط في اتجاه واحد." },
    real: { before: "ورقة أخرى", after: "بردي", clue: "طبقتان متقاطعتان من الشرائح." },
  },
})
