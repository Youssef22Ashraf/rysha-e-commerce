/**
 * The letter key of the workshop. Every sign stands for a sound, so SH is one sign and not two.
 * The scribes of ancient Egypt did not write vowels. For those, the key uses signs that sound close to them.
 */
export const letterKey = [
  { sign: "vulture", picture: "vulture", latin: ["a"], arabic: ["ا", "ى", "ة"] },
  { sign: "forearm", picture: "forearm", latin: [], arabic: ["ع"] },
  { sign: "foot", picture: "foot", latin: ["b"], arabic: ["ب"] },
  { sign: "hand", picture: "hand", latin: ["d"], arabic: ["د", "ض"] },
  { sign: "reed", picture: "reed", latin: ["e", "i"], arabic: [] },
  { sign: "viper", picture: "horned viper", latin: ["f", "ph", "v"], arabic: ["ف", "ڤ"] },
  { sign: "jarStand", picture: "jar stand", latin: ["g", "gh"], arabic: ["ج", "غ"] },
  { sign: "shelter", picture: "reed shelter", latin: ["h"], arabic: ["ه"] },
  { sign: "twistedFlax", picture: "twisted flax", latin: [], arabic: ["ح"] },
  { sign: "cobra", picture: "cobra", latin: ["j", "dj"], arabic: ["چ"] },
  { sign: "basket", picture: "basket", latin: ["k", "c", "ck"], arabic: ["ك"] },
  { sign: "sieve", picture: "sieve", latin: ["kh"], arabic: ["خ"] },
  { sign: "lion", picture: "lion", latin: ["l"], arabic: ["ل"] },
  { sign: "owl", picture: "owl", latin: ["m"], arabic: ["م"] },
  { sign: "water", picture: "water", latin: ["n"], arabic: ["ن"] },
  { sign: "lasso", picture: "lasso", latin: ["o"], arabic: [] },
  { sign: "stool", picture: "stool", latin: ["p"], arabic: ["پ"] },
  { sign: "hillSlope", picture: "hill slope", latin: ["q"], arabic: ["ق"] },
  { sign: "mouth", picture: "mouth", latin: ["r"], arabic: ["ر"] },
  { sign: "foldedCloth", picture: "folded cloth", latin: ["s"], arabic: ["س", "ص"] },
  { sign: "pool", picture: "pool", latin: ["sh", "ch"], arabic: ["ش"] },
  { sign: "loaf", picture: "loaf of bread", latin: ["t"], arabic: ["ت", "ط"] },
  { sign: "tetheringRope", picture: "rope", latin: ["th"], arabic: ["ث"] },
  { sign: "quailChick", picture: "quail chick", latin: ["u", "w", "oo", "ou"], arabic: ["و"] },
  { sign: "twoReeds", picture: "two reeds", latin: ["y"], arabic: ["ي"] },
  { sign: "doorBolt", picture: "door bolt", latin: ["z"], arabic: ["ز", "ذ", "ظ"] },
] as const

export type LetterSign = (typeof letterKey)[number]["sign"]

/** What each sign shows. */
export const pictureOf = Object.fromEntries(
  letterKey.map(({ sign, picture }) => [sign, picture]),
) as Readonly<Record<LetterSign, string>>

/** Longer names would become too small to paint. */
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
