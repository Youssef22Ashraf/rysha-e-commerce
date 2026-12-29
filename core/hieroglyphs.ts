/**
 * The letter key of the workshop. Every sign stands for a sound, so SH is one sign and not two.
 * The scribes of ancient Egypt did not write vowels. For those, the key uses signs that sound close to them.
 */
export const letterKey = [
  { sign: "vulture", latin: ["a"], arabic: ["ا", "ى", "ة"] },
  { sign: "forearm", latin: [], arabic: ["ع"] },
  { sign: "foot", latin: ["b"], arabic: ["ب"] },
  { sign: "hand", latin: ["d"], arabic: ["د", "ض"] },
  { sign: "reed", latin: ["e", "i"], arabic: [] },
  { sign: "viper", latin: ["f", "ph", "v"], arabic: ["ف", "ڤ"] },
  { sign: "jarStand", latin: ["g", "gh"], arabic: ["ج", "غ"] },
  { sign: "shelter", latin: ["h"], arabic: ["ه"] },
  { sign: "twistedFlax", latin: [], arabic: ["ح"] },
  { sign: "cobra", latin: ["j", "dj"], arabic: ["چ"] },
  { sign: "basket", latin: ["k", "c", "ck"], arabic: ["ك"] },
  { sign: "sieve", latin: ["kh"], arabic: ["خ"] },
  { sign: "lion", latin: ["l"], arabic: ["ل"] },
  { sign: "owl", latin: ["m"], arabic: ["م"] },
  { sign: "water", latin: ["n"], arabic: ["ن"] },
  { sign: "lasso", latin: ["o"], arabic: [] },
  { sign: "stool", latin: ["p"], arabic: ["پ"] },
  { sign: "hillSlope", latin: ["q"], arabic: ["ق"] },
  { sign: "mouth", latin: ["r"], arabic: ["ر"] },
  { sign: "foldedCloth", latin: ["s"], arabic: ["س", "ص"] },
  { sign: "pool", latin: ["sh", "ch"], arabic: ["ش"] },
  { sign: "loaf", latin: ["t"], arabic: ["ت", "ط"] },
  { sign: "tetheringRope", latin: ["th"], arabic: ["ث"] },
  { sign: "quailChick", latin: ["u", "w", "oo", "ou"], arabic: ["و"] },
  { sign: "twoReeds", latin: ["y"], arabic: ["ي"] },
  { sign: "doorBolt", latin: ["z"], arabic: ["ز", "ذ", "ظ"] },
] as const

export type LetterSign = (typeof letterKey)[number]["sign"]

/** The signs of a longer name would become too small. */
export const MAX_NAME_LENGTH = 20

interface Rule {
  readonly pattern: string
  readonly signs: readonly LetterSign[]
}

/** Letters whose sound depends on their neighbours, and the one letter with two sounds. */
const exceptions: readonly Rule[] = [
  { pattern: "ch(?=[lr]|ael|ary|ol)", signs: ["basket"] }, // Chloe, Christina, Michael
  { pattern: "sch", signs: ["pool"] }, // Schmidt
  { pattern: "c(?=[eiy])", signs: ["foldedCloth"] }, // Cecilia
  { pattern: "th(?=om)", signs: ["loaf"] }, // Thomas
  { pattern: "x", signs: ["basket", "foldedCloth"] },
]

/** Groups such as SH come before the single letters they are made of. */
const rules: readonly Rule[] = [
  ...exceptions,
  ...letterKey
    .flatMap(({ sign, latin, arabic }) =>
      [...latin, ...arabic].map((letters) => ({ pattern: letters, signs: [sign] })),
    )
    .sort((a, b) => b.pattern.length - a.pattern.length),
]

/** One group for every rule. Letters and numbers that fit no rule are found too. */
const anyLetter = new RegExp(
  [...rules.map(({ pattern }) => `(${pattern})`), "[\\p{L}\\p{N}]"].join("|"),
  "gu",
)

/** Letters of other languages, and the letters of our key that sound the same. */
const plainLetters: Readonly<Record<string, string>> = {
  ß: "s",
  æ: "ae",
  œ: "oe",
  ø: "o",
  ł: "l",
  đ: "d",
  ð: "th",
  þ: "th",
  ı: "i",
  ç: "s",
  č: "ch",
  š: "sh",
  ş: "sh",
  ک: "ك",
  گ: "ج",
  ی: "ي",
}

const simplify = (name: string): string =>
  name
    .normalize("NFC")
    .toLowerCase()
    .replace(/\p{L}/gu, (letter) => plainLetters[letter] ?? letter)
    // Splits marks from their letter, then drops them: é becomes e, and أ becomes ا.
    .normalize("NFKD")
    .replace(/[\p{M}ـء]/gu, "")
    // A doubled Latin letter is one sound. OO is another sound than O.
    .replace(/([a-np-z])\1+/g, "$1")

export interface WrittenSound {
  /** The letters of the name that were read as one sound. */
  readonly letters: string
  readonly signs: readonly LetterSign[]
}

export interface WrittenName {
  readonly sounds: readonly WrittenSound[]
  /** Letters and numbers that the key has no sign for. */
  readonly unknown: readonly string[]
}

/** Writes a name in hieroglyphs, sound by sound. */
export function writeName(name: string): WrittenName {
  const sounds: WrittenSound[] = []
  const unknown: string[] = []
  for (const [letters, ...groups] of simplify(name).matchAll(anyLetter)) {
    const rule = rules[groups.findIndex((group) => group !== undefined)]
    if (rule) sounds.push({ letters, signs: rule.signs })
    else unknown.push(letters)
  }
  return { sounds, unknown }
}
